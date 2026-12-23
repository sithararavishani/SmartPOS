const express = require('express');
const {
  getDashboardStats,
  getSalesReport,
  getCashierSummary,
  getTopProducts,
  getLowStockReport,
  exportSalesCsv,
  exportProductsCsv,
  getAuditLogs,
} = require('../controllers/reportController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, adminOnly, getDashboardStats);
router.get('/sales', protect, adminOnly, getSalesReport);
router.get('/cashier-summary', protect, adminOnly, getCashierSummary);
router.get('/top-products', protect, adminOnly, getTopProducts);
router.get('/low-stock', protect, adminOnly, getLowStockReport);
router.get('/export/sales', protect, adminOnly, exportSalesCsv);
router.get('/export/products', protect, adminOnly, exportProductsCsv);
router.get('/audit-logs', protect, adminOnly, getAuditLogs);

module.exports = router;
