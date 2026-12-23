const express = require('express');
const {
  createSale,
  getSales,
  getMySales,
  getSaleById,
  getSaleInvoicePdf,
  updateSaleStatus,
} = require('../controllers/saleController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createSale);
router.get('/', protect, adminOnly, getSales);
router.get('/my', protect, getMySales);
router.get('/:id', protect, getSaleById);
router.get('/:id/invoice', protect, getSaleInvoicePdf);
router.put('/:id/status', protect, adminOnly, updateSaleStatus);

module.exports = router;
