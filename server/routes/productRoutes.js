const express = require('express');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  adjustStock,
} = require('../controllers/productController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const {
  productCreateValidation,
  productUpdateValidation,
  adjustStockValidation,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', protect, allowRoles('admin', 'manager'), productCreateValidation, createProduct);
router.put('/:id', protect, allowRoles('admin', 'manager'), productUpdateValidation, updateProduct);
router.delete('/:id', protect, allowRoles('admin', 'manager'), deleteProduct);
router.post('/:id/adjust-stock', protect, allowRoles('admin', 'manager'), adjustStockValidation, adjustStock);

module.exports = router;
