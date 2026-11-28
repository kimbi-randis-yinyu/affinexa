const express = require('express');
const router = express.Router();
const { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/product.controller');
const { protect } = require('../middlewares/auth.middleware');
const { adminOnly } = require('../middlewares/admin.middleware');

// GET /api/products — List all active products (public)
router.get('/', getAllProducts);

// GET /api/products/:id — Get single product detail (public)
router.get('/:id', getProductById);

// POST /api/products — Create product (admin only)
router.post('/', protect, adminOnly, createProduct);

// PUT /api/products/:id — Update product (admin only)
router.put('/:id', protect, adminOnly, updateProduct);

// DELETE /api/products/:id — Delete product (admin only)
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
