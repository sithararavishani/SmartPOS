const Supplier = require('../models/Supplier');
const logAudit = require('../utils/logAudit');

const createSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.create(req.body);
    await logAudit(req, 'CREATE', 'Supplier', supplier._id, `Created supplier ${supplier.name}`);
    res.status(201).json(supplier);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ createdAt: -1 });
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    await logAudit(req, 'UPDATE', 'Supplier', supplier._id, `Updated supplier ${supplier.name}`);
    res.json(supplier);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);
    if (!supplier) {
      return res.status(404).json({ message: 'Supplier not found' });
    }
    await logAudit(req, 'DELETE', 'Supplier', supplier._id, `Deleted supplier ${supplier.name}`);
    res.json({ message: 'Supplier deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSupplier,
  getSuppliers,
  updateSupplier,
  deleteSupplier,
};
