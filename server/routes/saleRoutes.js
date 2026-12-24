const express = require('express');
const {
  createSale,
  getSales,
  getMySales,
  getSaleById,
  getSaleInvoicePdf,
  updateSaleStatus,
  refundSale,
} = require('../controllers/saleController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const { saleCreateValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/', protect, saleCreateValidation, createSale);
router.get('/', protect, allowRoles('admin', 'manager'), getSales);
router.get('/my', protect, getMySales);
router.get('/:id', protect, getSaleById);
router.get('/:id/invoice', protect, getSaleInvoicePdf);
router.put('/:id/status', protect, allowRoles('admin', 'manager'), updateSaleStatus);
router.put('/:id/refund', protect, allowRoles('admin', 'manager'), refundSale);

module.exports = router;
