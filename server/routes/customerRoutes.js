const express = require('express');
const {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerSales,
} = require('../controllers/customerController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const {
  customerCreateValidation,
  customerUpdateValidation,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.post('/', protect, customerCreateValidation, createCustomer);
router.put('/:id', protect, customerUpdateValidation, updateCustomer);
router.delete('/:id', protect, allowRoles('admin', 'manager'), deleteCustomer);
router.get('/:id/sales', protect, getCustomerSales);

module.exports = router;
