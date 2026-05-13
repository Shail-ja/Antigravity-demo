/**
 * FreshCart API Client
 * Handles all HTTP communication with the backend.
 */
const API = {
  BASE: '/api',

  async request(endpoint, options = {}) {
    const url = `${this.BASE}${endpoint}`;
    const config = {
      headers: { 'Content-Type': 'application/json' },
      ...options
    };
    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }
    const res = await fetch(url, config);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  // Products
  getProducts(params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/products${q ? '?' + q : ''}`);
  },
  getProduct(id) {
    return this.request(`/products/${id}`);
  },
  getCategories() {
    return this.request('/categories');
  },

  // Cart
  getCart() {
    return this.request('/cart');
  },
  addToCart(productId, quantity = 1) {
    return this.request('/cart/items', {
      method: 'POST',
      body: { productId, quantity }
    });
  },
  updateCartItem(productId, quantity) {
    return this.request(`/cart/items/${productId}`, {
      method: 'PUT',
      body: { quantity }
    });
  },
  removeFromCart(productId) {
    return this.request(`/cart/items/${productId}`, { method: 'DELETE' });
  },
  clearCart() {
    return this.request('/cart', { method: 'DELETE' });
  },

  // Orders
  placeOrder(customer) {
    return this.request('/orders', {
      method: 'POST',
      body: { customer }
    });
  },
  getOrders() {
    return this.request('/orders');
  },
  getOrder(id) {
    return this.request(`/orders/${id}`);
  }
};
