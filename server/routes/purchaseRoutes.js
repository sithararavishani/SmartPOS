const express = require('express');
const {
  createPurchase,
  getPurchases,
  getPurchaseById,
} = require('../controllers/purchaseController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const { purchaseCreateValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', protect, allowRoles('admin', 'manager'), getPurchases);
router.get('/:id', protect, allowRoles('admin', 'manager'), getPurchaseById);
router.post('/', protect, allowRoles('admin', 'manager'), purchaseCreateValidation, createPurchase);

module.exports = router;
