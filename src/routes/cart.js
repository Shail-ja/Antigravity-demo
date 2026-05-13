const express = require('express');
const router = express.Router();
const cartStore = require('../models/Cart');
const products = require('../data/products.json');

/**
 * GET /api/cart
 * Returns the current cart with full product details and totals.
 */
router.get('/', (req, res) => {
  const cart = cartStore.getCart();

  // Enrich cart items with product details
  const enrichedItems = cart.items.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product: product || null,
      subtotal: product ? +(product.price * item.quantity).toFixed(2) : 0
    };
  }).filter(item => item.product !== null);

  const total = enrichedItems.reduce((sum, item) => sum + item.subtotal, 0);

  res.json({
    success: true,
    data: {
      ...cart,
      items: enrichedItems,
      total: +total.toFixed(2),
      itemCount: cartStore.getItemCount()
    }
  });
});

/**
 * POST /api/cart/items
 * Add an item to the cart.
 */
router.post('/items', (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) return res.status(400).json({ success: false, error: 'productId is required' });

  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
  if (!product.inStock) return res.status(400).json({ success: false, error: 'Product is out of stock' });

  cartStore.addItem(productId, quantity);
  res.status(201).json({ success: true, message: 'Item added to cart' });
});

/**
 * PUT /api/cart/items/:productId
 * Update item quantity.
 */
router.put('/items/:productId', (req, res) => {
  const { quantity } = req.body;
  if (quantity === undefined || quantity < 0) return res.status(400).json({ success: false, error: 'Valid quantity is required' });

  const result = cartStore.updateItem(req.params.productId, quantity);
  if (!result) return res.status(404).json({ success: false, error: 'Item not found in cart' });

  res.json({ success: true, message: 'Cart updated' });
});

/**
 * DELETE /api/cart/items/:productId
 * Remove an item from the cart.
 */
router.delete('/items/:productId', (req, res) => {
  const result = cartStore.removeItem(req.params.productId);
  if (!result) return res.status(404).json({ success: false, error: 'Item not found in cart' });

  res.json({ success: true, message: 'Item removed from cart' });
});

/**
 * DELETE /api/cart
 * Clear the entire cart.
 */
router.delete('/', (req, res) => {
  cartStore.clearCart();
  res.json({ success: true, message: 'Cart cleared' });
});

module.exports = router;
