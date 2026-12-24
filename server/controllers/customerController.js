const Customer = require('../models/Customer');
const Sale = require('../models/Sale');
const logAudit = require('../utils/logAudit');

const createCustomer = async (req, res) => {
  try {
    const customer = await Customer.create(req.body);
    await logAudit(req, 'CREATE', 'Customer', customer._id, `Created customer ${customer.name}`);
    res.status(201).json(customer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    await logAudit(req, 'UPDATE', 'Customer', customer._id, `Updated customer ${customer.name}`);
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    await logAudit(req, 'UPDATE', 'Customer', customer._id, `Updated customer ${customer.name}`);
    res.json(customer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    await logAudit(req, 'DELETE', 'Customer', customer._id, `Deleted customer ${customer.name}`);
    res.json({ message: 'Customer deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCustomerSales = async (req, res) => {
  try {
    const sales = await Sale.find({ customer: req.params.id }).sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerSales,
};
