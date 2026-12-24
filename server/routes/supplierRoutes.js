const express = require('express');
const {
  createSupplier,
  getSuppliers,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/supplierController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const {
  supplierCreateValidation,
  supplierUpdateValidation,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getSuppliers);
router.post('/', protect, allowRoles('admin', 'manager'), supplierCreateValidation, createSupplier);
router.put('/:id', protect, allowRoles('admin', 'manager'), supplierUpdateValidation, updateSupplier);
router.delete('/:id', protect, allowRoles('admin', 'manager'), deleteSupplier);

module.exports = router;
