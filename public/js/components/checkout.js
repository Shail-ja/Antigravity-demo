/**
 * Checkout component
 * Renders the checkout form and order confirmation page.
 */
const Checkout = {
  /** Render the checkout page with delivery form */
  async renderPage() {
    const main = document.getElementById('main-content');
    main.innerHTML = Utils.spinner();

    try {
      const res = await API.getCart();
      const cart = res.data;

      if (cart.items.length === 0) {
        app.navigate('cart');
        return;
      }

      const deliveryFee = cart.total > 35 ? 0 : 4.99;
      const grandTotal = cart.total + deliveryFee;

      main.innerHTML = `
        <div class="checkout-page fade-in">
          <div class="page-header">
            <button class="back-btn" onclick="app.navigate('cart')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>
              </svg>
            </button>
            <div>
              <h1 class="page-title">Checkout</h1>
              <div class="page-subtitle">Complete your order</div>
            </div>
          </div>

          <div class="checkout-form" id="checkout-form">
            <div class="form-group">
              <label for="customer-name">Full Name</label>
              <input type="text" id="customer-name" placeholder="John Doe" required>
            </div>
            <div class="form-group">
              <label for="customer-phone">Phone Number</label>
              <input type="tel" id="customer-phone" placeholder="+1 (555) 123-4567" required>
            </div>
            <div class="form-group">
              <label for="customer-address">Delivery Address</label>
              <textarea id="customer-address" placeholder="123 Main Street, Apt 4B, New York, NY 10001" required></textarea>
            </div>
          </div>

          <div class="cart-summary">
            <div class="cart-summary-row">
              <span>Items (${cart.itemCount})</span>
              <span>${Utils.formatPrice(cart.total)}</span>
            </div>
            <div class="cart-summary-row">
              <span>Delivery</span>
              <span>${deliveryFee === 0 ? '<span style="color: var(--accent)">FREE</span>' : Utils.formatPrice(deliveryFee)}</span>
            </div>
            <div class="cart-summary-row total">
              <span>Total</span>
              <span>${Utils.formatPrice(grandTotal)}</span>
            </div>
            <button class="checkout-btn" id="place-order-btn" onclick="Checkout.placeOrder()">
              🛒 Place Order — ${Utils.formatPrice(grandTotal)}
            </button>
          </div>
        </div>
      `;
    } catch (err) {
      main.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><h3>Error</h3><p>${err.message}</p></div>`;
    }
  },

  /** Validate and place the order */
  async placeOrder() {
    const name = document.getElementById('customer-name').value.trim();
    const phone = document.getElementById('customer-phone').value.trim();
    const address = document.getElementById('customer-address').value.trim();

    if (!name || !phone || !address) {
      Utils.showToast('Please fill in all fields', '⚠️');
      return;
    }

    const btn = document.getElementById('place-order-btn');
    btn.disabled = true;
    btn.innerHTML = 'Placing order...';

    try {
      const res = await API.placeOrder({ name, phone, address });
      await app.updateCartBadge();
      this.renderConfirmation(res.data);
    } catch (err) {
      Utils.showToast(err.message, '❌');
      btn.disabled = false;
      btn.innerHTML = '🛒 Place Order';
    }
  },

  /** Render order confirmation page */
  renderConfirmation(order) {
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="order-confirmation fade-in">
        <div class="order-success-icon">🎉</div>
        <h2>Order Placed!</h2>
        <p>Your groceries are on their way.</p>
        <p style="color: var(--text-muted); font-size: 13px; margin-top: 8px;">
          Total: <strong style="color: var(--text-primary)">${Utils.formatPrice(order.total)}</strong>
        </p>
        <div class="order-id">Order #${order.id.slice(0, 8).toUpperCase()}</div>
        <br>
        <button class="continue-btn" onclick="app.navigate('home')">
          ← Continue Shopping
        </button>
      </div>
    `;
  }
};
