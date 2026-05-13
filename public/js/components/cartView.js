/**
 * CartView component
 * Renders the shopping cart page with item management.
 */
const CartView = {
  /** Render the full cart page */
  async renderPage() {
    const main = document.getElementById('main-content');
    main.innerHTML = Utils.spinner();

    try {
      const res = await API.getCart();
      const cart = res.data;

      if (cart.items.length === 0) {
        main.innerHTML = `
          <div class="cart-page fade-in">
            <div class="page-header">
              <button class="back-btn" onclick="app.navigate('home')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>
                </svg>
              </button>
              <div>
                <h1 class="page-title">Your Cart</h1>
              </div>
            </div>
            <div class="empty-state">
              <div class="empty-state-icon">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Looks like you haven't added any items yet.</p>
              <button class="continue-btn" onclick="app.navigate('home')">Start Shopping</button>
            </div>
          </div>
        `;
        return;
      }

      const itemsHTML = cart.items.map(item => {
        const gradient = Utils.getCategoryGradient(item.product.category);
        return `
          <div class="cart-item fade-in" data-product-id="${item.productId}">
            <div class="cart-item-emoji" style="background: ${gradient}">${item.product.emoji}</div>
            <div class="cart-item-info">
              <div class="cart-item-name">${item.product.name}</div>
              <div class="cart-item-price">${Utils.formatPrice(item.product.price)} / ${item.product.unit}</div>
            </div>
            <div class="cart-item-controls">
              <button class="qty-btn" onclick="CartView.updateQty('${item.productId}', ${item.quantity - 1})">−</button>
              <span class="qty-value">${item.quantity}</span>
              <button class="qty-btn" onclick="CartView.updateQty('${item.productId}', ${item.quantity + 1})">+</button>
            </div>
            <div class="cart-item-subtotal">${Utils.formatPrice(item.subtotal)}</div>
            <button class="cart-item-remove" onclick="CartView.removeItem('${item.productId}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        `;
      }).join('');

      const deliveryFee = cart.total > 35 ? 0 : 4.99;
      const grandTotal = cart.total + deliveryFee;

      main.innerHTML = `
        <div class="cart-page fade-in">
          <div class="page-header">
            <button class="back-btn" onclick="app.navigate('home')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>
              </svg>
            </button>
            <div>
              <h1 class="page-title">Your Cart</h1>
              <div class="page-subtitle">${cart.itemCount} item${cart.itemCount !== 1 ? 's' : ''}</div>
            </div>
          </div>
          <div class="cart-items">${itemsHTML}</div>
          <div class="cart-summary">
            <div class="cart-summary-row">
              <span>Subtotal</span>
              <span>${Utils.formatPrice(cart.total)}</span>
            </div>
            <div class="cart-summary-row">
              <span>Delivery</span>
              <span>${deliveryFee === 0 ? '<span style="color: var(--accent)">FREE</span>' : Utils.formatPrice(deliveryFee)}</span>
            </div>
            ${deliveryFee > 0 ? `<div class="cart-summary-row"><span style="font-size: 12px; color: var(--accent)">Free delivery on orders over $35</span><span></span></div>` : ''}
            <div class="cart-summary-row total">
              <span>Total</span>
              <span>${Utils.formatPrice(grandTotal)}</span>
            </div>
            <button class="checkout-btn" onclick="app.navigate('checkout')">
              Proceed to Checkout →
            </button>
          </div>
        </div>
      `;
    } catch (err) {
      main.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><h3>Error loading cart</h3><p>${err.message}</p></div>`;
    }
  },

  /** Update item quantity */
  async updateQty(productId, newQty) {
    try {
      if (newQty <= 0) {
        await API.removeFromCart(productId);
        Utils.showToast('Item removed', '🗑️');
      } else {
        await API.updateCartItem(productId, newQty);
      }
      await app.updateCartBadge();
      await this.renderPage();
    } catch (err) {
      Utils.showToast(err.message, '❌');
    }
  },

  /** Remove an item entirely */
  async removeItem(productId) {
    try {
      await API.removeFromCart(productId);
      Utils.showToast('Item removed', '🗑️');
      await app.updateCartBadge();
      await this.renderPage();
    } catch (err) {
      Utils.showToast(err.message, '❌');
    }
  }
};
