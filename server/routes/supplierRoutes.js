const express = require('express');
const {
  createSupplier,
  getSuppliers,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/supplierController');
const { protect, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getSuppliers);
router.post('/', protect, allowRoles('admin', 'manager'), createSupplier);
router.put('/:id', protect, allowRoles('admin', 'manager'), updateSupplier);
router.delete('/:id', protect, allowRoles('admin', 'manager'), deleteSupplier);

module.exports = router;
