const express = require('express');
const {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const {
  categoryCreateValidation,
  categoryUpdateValidation,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, allowRoles('admin', 'manager'), categoryCreateValidation, createCategory);
router.put('/:id', protect, allowRoles('admin', 'manager'), categoryUpdateValidation, updateCategory);
router.delete('/:id', protect, allowRoles('admin', 'manager'), deleteCategory);

module.exports = router;
