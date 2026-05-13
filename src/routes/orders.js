const express = require('express');
const router = express.Router();
const orderStore = require('../models/Order');
const cartStore = require('../models/Cart');
const products = require('../data/products.json');

/**
 * POST /api/orders
 * Place a new order from the current cart.
 * Body: { customer: { name, address, phone } }
 */
router.post('/', (req, res) => {
  const { customer } = req.body;

  if (!customer || !customer.name || !customer.address || !customer.phone) {
    return res.status(400).json({
      success: false,
      error: 'Customer name, address, and phone are required'
    });
  }

  const cart = cartStore.getCart();
  if (cart.items.length === 0) {
    return res.status(400).json({ success: false, error: 'Cart is empty' });
  }

  // Build order items with prices
  const orderItems = cart.items.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      productId: item.productId,
      quantity: item.quantity,
      price: product ? product.price : 0
    };
  });

  const total = orderItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const order = orderStore.createOrder(orderItems, customer, +total.toFixed(2));

  // Clear cart after order
  cartStore.clearCart();

  res.status(201).json({ success: true, data: order });
});

/**
 * GET /api/orders
 */
router.get('/', (req, res) => {
  res.json({ success: true, data: orderStore.getAllOrders() });
});

/**
 * GET /api/orders/:id
 */
router.get('/:id', (req, res) => {
  const order = orderStore.getOrderById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }
  res.json({ success: true, data: order });
});

module.exports = router;
