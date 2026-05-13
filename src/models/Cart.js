const { v4: uuidv4 } = require('uuid');

/**
 * In-memory Cart Store
 * Manages a single cart instance for the application.
 */
class CartStore {
  constructor() {
    this.cart = {
      id: uuidv4(),
      items: [],
      updatedAt: new Date().toISOString()
    };
  }

  /** Get the current cart */
  getCart() {
    return { ...this.cart };
  }

  /** Add an item to the cart, or increment quantity if already present */
  addItem(productId, quantity = 1) {
    const existing = this.cart.items.find(i => i.productId === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.cart.items.push({
        productId,
        quantity,
        addedAt: new Date().toISOString()
      });
    }
    this.cart.updatedAt = new Date().toISOString();
    return this.getCart();
  }

  /** Update the quantity of a specific item */
  updateItem(productId, quantity) {
    const item = this.cart.items.find(i => i.productId === productId);
    if (!item) return null;

    if (quantity <= 0) {
      return this.removeItem(productId);
    }

    item.quantity = quantity;
    this.cart.updatedAt = new Date().toISOString();
    return this.getCart();
  }

  /** Remove an item from the cart */
  removeItem(productId) {
    const index = this.cart.items.findIndex(i => i.productId === productId);
    if (index === -1) return null;

    this.cart.items.splice(index, 1);
    this.cart.updatedAt = new Date().toISOString();
    return this.getCart();
  }

  /** Clear all items from the cart */
  clearCart() {
    this.cart.items = [];
    this.cart.updatedAt = new Date().toISOString();
    return this.getCart();
  }

  /** Get total number of items in cart */
  getItemCount() {
    return this.cart.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}

// Singleton instance
module.exports = new CartStore();
