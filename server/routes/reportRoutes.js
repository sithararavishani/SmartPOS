const express = require('express');
const {
  getDashboardStats,
  getSalesReport,
  getCashierSummary,
  getTopProducts,
  getLowStockReport,
} = require('../controllers/reportController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, adminOnly, getDashboardStats);
router.get('/sales', protect, adminOnly, getSalesReport);
router.get('/cashier-summary', protect, adminOnly, getCashierSummary);
router.get('/top-products', protect, adminOnly, getTopProducts);
router.get('/low-stock', protect, adminOnly, getLowStockReport);

module.exports = router;
