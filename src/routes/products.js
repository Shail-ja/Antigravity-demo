const express = require('express');
const router = express.Router();
const categoryRouter = express.Router();
const products = require('../data/products.json');

/**
 * GET /api/products
 * Returns all products, optionally filtered by category or search query.
 */
router.get('/', (req, res) => {
  let result = [...products];

  // Filter by category
  if (req.query.category) {
    result = result.filter(
      p => p.category.toLowerCase() === req.query.category.toLowerCase()
    );
  }

  // Search by name
  if (req.query.search) {
    const q = req.query.search.toLowerCase();
    result = result.filter(
      p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, data: result, count: result.length });
});

/**
 * GET /api/products/:id
 * Returns a single product by ID.
 */
router.get('/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }
  res.json({ success: true, data: product });
});

/**
 * GET /api/categories
 * Returns all unique product categories.
 */
categoryRouter.get('/', (req, res) => {
  const categoryMap = {};
  products.forEach(p => {
    if (!categoryMap[p.category]) {
      categoryMap[p.category] = { name: p.category, count: 0, emoji: '' };
    }
    categoryMap[p.category].count++;
    // Use the first product's emoji as the category icon
    if (!categoryMap[p.category].emoji) {
      categoryMap[p.category].emoji = p.emoji;
    }
  });

  const categories = Object.values(categoryMap);
  res.json({ success: true, data: categories });
});

router.categoryRouter = categoryRouter;
module.exports = router;
