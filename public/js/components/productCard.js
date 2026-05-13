/**
 * ProductCard component
 * Renders individual product cards and the full product listing page.
 */
const ProductCard = {
  /** Render a single product card */
  render(product) {
    const gradient = Utils.getCategoryGradient(product.category);
    return `
      <div class="product-card" data-id="${product.id}">
        <div class="product-card-image" style="background: ${gradient}">
          <span>${product.emoji}</span>
        </div>
        <div class="product-card-body">
          <div class="product-card-category">${product.category}</div>
          <div class="product-card-name">${product.name}</div>
          <div class="product-card-desc">${product.description}</div>
          <div class="product-card-footer">
            <div class="product-price">
              <span class="product-price-value">${Utils.formatPrice(product.price)}</span>
              <span class="product-price-unit">per ${product.unit}</span>
            </div>
            <button class="add-to-cart-btn" id="add-btn-${product.id}" onclick="ProductCard.addToCart('${product.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add
            </button>
          </div>
        </div>
      </div>
    `;
  },

  /** Render the full home page with hero, categories, and product grid */
  async renderPage(categoryFilter = null, searchQuery = null) {
    const main = document.getElementById('main-content');
    main.innerHTML = Utils.spinner();

    try {
      const [productsRes, categoriesRes] = await Promise.all([
        API.getProducts(
          categoryFilter ? { category: categoryFilter } :
          searchQuery ? { search: searchQuery } : {}
        ),
        API.getCategories()
      ]);

      const products = productsRes.data;
      const categories = categoriesRes.data;

      const heroHTML = (!categoryFilter && !searchQuery) ? `
        <section class="hero">
          <h1>Fresh groceries, delivered fast</h1>
          <p>Shop premium produce, dairy, bakery and more — all from the comfort of your home.</p>
        </section>
      ` : '';

      const categoryChips = `
        <div class="category-bar">
          <button class="category-chip ${!categoryFilter ? 'active' : ''}" onclick="ProductCard.filterCategory(null)">
            <span class="chip-emoji">🏪</span> All
          </button>
          ${categories.map(c => `
            <button class="category-chip ${categoryFilter === c.name ? 'active' : ''}" 
                    onclick="ProductCard.filterCategory('${c.name}')">
              <span class="chip-emoji">${c.emoji}</span> ${c.name}
            </button>
          `).join('')}
        </div>
      `;

      const searchInfo = searchQuery ? `
        <div style="margin-bottom: 16px; color: var(--text-secondary); font-size: 14px;">
          Showing ${products.length} result${products.length !== 1 ? 's' : ''} for "<strong style="color: var(--text-primary)">${searchQuery}</strong>"
          <button onclick="ProductCard.clearSearch()" style="margin-left: 8px; background: none; border: none; color: var(--accent); cursor: pointer; font-family: var(--font); font-size: 13px;">Clear</button>
        </div>
      ` : '';

      const gridHTML = products.length > 0
        ? `<div class="product-grid">${products.map(p => this.render(p)).join('')}</div>`
        : `<div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <h3>No products found</h3>
            <p>Try a different category or search term.</p>
            <button class="continue-btn" onclick="ProductCard.filterCategory(null)">View All Products</button>
          </div>`;

      main.innerHTML = heroHTML + categoryChips + searchInfo + gridHTML;
    } catch (err) {
      main.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><h3>Oops!</h3><p>${err.message}</p></div>`;
    }
  },

  /** Add a product to cart with animation feedback */
  async addToCart(productId) {
    const btn = document.getElementById(`add-btn-${productId}`);
    try {
      btn.innerHTML = '✓ Added';
      btn.classList.add('added');
      await API.addToCart(productId);
      await app.updateCartBadge();
      Utils.showToast('Added to cart', '🛒');
      setTimeout(() => {
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg> Add`;
        btn.classList.remove('added');
      }, 1200);
    } catch (err) {
      Utils.showToast(err.message, '❌');
      btn.innerHTML = 'Add';
      btn.classList.remove('added');
    }
  },

  /** Filter by category */
  filterCategory(category) {
    app.currentCategory = category;
    this.renderPage(category, null);
  },

  /** Clear search */
  clearSearch() {
    document.getElementById('search-input').value = '';
    app.currentSearch = null;
    this.renderPage(app.currentCategory, null);
  }
};
