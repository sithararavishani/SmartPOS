const express = require('express');
const {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerSales,
} = require('../controllers/customerController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.post('/', protect, adminOnly, createCustomer);
router.put('/:id', protect, adminOnly, updateCustomer);
router.delete('/:id', protect, adminOnly, deleteCustomer);
router.get('/:id/sales', protect, getCustomerSales);

module.exports = router;
