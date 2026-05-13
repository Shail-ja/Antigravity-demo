const { v4: uuidv4 } = require('uuid');

/**
 * In-memory Order Store
 * Manages order creation and retrieval.
 */
class OrderStore {
  constructor() {
    this.orders = [];
  }

  /** Create a new order from cart items */
  createOrder(items, customer, total) {
    const order = {
      id: uuidv4(),
      items: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      })),
      customer: {
        name: customer.name,
        address: customer.address,
        phone: customer.phone
      },
      total,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    this.orders.push(order);
    return order;
  }

  /** Get all orders, newest first */
  getAllOrders() {
    return [...this.orders].reverse();
  }

  /** Get a single order by ID */
  getOrderById(id) {
    return this.orders.find(o => o.id === id) || null;
  }
}

// Singleton instance
module.exports = new OrderStore();
