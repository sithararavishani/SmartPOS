const express = require('express');
const {
  createPurchase,
  getPurchases,
  getPurchaseById,
} = require('../controllers/purchaseController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, adminOnly, getPurchases);
router.get('/:id', protect, adminOnly, getPurchaseById);
router.post('/', protect, adminOnly, createPurchase);

module.exports = router;
