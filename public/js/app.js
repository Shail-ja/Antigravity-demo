/**
 * Main Application Logic & Router
 */
const app = {
  currentRoute: 'home',
  currentCategory: null,
  currentSearch: null,

  /** Initialize the application */
  async init() {
    this.setupEventListeners();
    await this.updateCartBadge();
    this.navigate('home');
  },

  /** Simple SPA routing */
  navigate(route) {
    this.currentRoute = route;
    
    // Update active states
    document.querySelectorAll('.logo').forEach(el => el.style.opacity = route === 'home' ? '1' : '0.8');

    switch (route) {
      case 'home':
        ProductCard.renderPage(this.currentCategory, this.currentSearch);
        break;
      case 'cart':
        CartView.renderPage();
        break;
      case 'checkout':
        Checkout.renderPage();
        break;
      default:
        this.navigate('home');
    }

    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  /** Update cart badge count */
  async updateCartBadge() {
    try {
      const res = await API.getCart();
      const count = res.data.itemCount;
      const badge = document.getElementById('cart-badge');
      
      badge.textContent = count;
      if (count > 0) {
        badge.classList.add('visible');
      } else {
        badge.classList.remove('visible');
      }
    } catch (err) {
      console.error('Failed to update cart badge:', err);
    }
  },

  /** Setup global event listeners */
  setupEventListeners() {
    // Header scroll effect
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        header.style.background = 'rgba(10, 14, 23, 0.95)';
        header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.5)';
      } else {
        header.style.background = 'rgba(10, 14, 23, 0.85)';
        header.style.boxShadow = 'none';
      }
    });

    // Search functionality
    const searchInput = document.getElementById('search-input');
    const handleSearch = Utils.debounce((e) => {
      const query = e.target.value.trim();
      this.currentSearch = query || null;
      this.currentCategory = null; // Clear category when searching
      
      // If we're not on home page, navigate there first
      if (this.currentRoute !== 'home') {
        this.navigate('home');
      } else {
        ProductCard.renderPage(this.currentCategory, this.currentSearch);
      }
    }, 400);

    searchInput.addEventListener('input', handleSearch);
  }
};

// Start application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
