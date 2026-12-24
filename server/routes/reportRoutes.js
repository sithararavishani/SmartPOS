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
  getSalesTrend,
  getProfitReport,
  getProfitByProduct,
  getProfitByCategory,
} = require('../controllers/reportController');
const { protect, adminOnly, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, allowRoles('admin', 'manager'), getDashboardStats);
router.get('/sales', protect, allowRoles('admin', 'manager'), getSalesReport);
router.get('/cashier-summary', protect, allowRoles('admin', 'manager'), getCashierSummary);
router.get('/top-products', protect, allowRoles('admin', 'manager'), getTopProducts);
router.get('/low-stock', protect, allowRoles('admin', 'manager'), getLowStockReport);
router.get('/export/sales', protect, allowRoles('admin', 'manager'), exportSalesCsv);
router.get('/export/products', protect, allowRoles('admin', 'manager'), exportProductsCsv);
router.get('/sales-trend', protect, allowRoles('admin', 'manager'), getSalesTrend);
router.get('/profit', protect, allowRoles('admin', 'manager'), getProfitReport);
router.get('/profit-by-product', protect, allowRoles('admin', 'manager'), getProfitByProduct);
router.get('/profit-by-category', protect, allowRoles('admin', 'manager'), getProfitByCategory);
router.get('/audit-logs', protect, adminOnly, getAuditLogs);

module.exports = router;
