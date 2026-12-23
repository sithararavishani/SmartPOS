const Sale = require('../models/Sale');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

const createSale = async (req, res) => {
  try {
    const { items, customer, discount = 0, tax = 0, paymentMethod = 'Cash' } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Sale items are required' });
    }

    const processedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      const unitPrice = item.price !== undefined ? Number(item.price) : product.price;
      subtotal += unitPrice * Number(item.quantity);

      processedItems.push({
        product: product._id,
        name: product.name,
        price: unitPrice,
        quantity: Number(item.quantity),
      });
    }

    for (const item of processedItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });

      await StockLog.create({
        product: item.product,
        type: 'OUT',
        quantity: item.quantity,
        reason: 'sale',
        createdBy: req.user._id,
      });
    }

    const year = new Date().getFullYear();
    const startOfYear = new Date(year, 0, 1);
    const count = await Sale.countDocuments({ createdAt: { $gte: startOfYear } });
    const invoiceNo = `INV-${year}-${String(count + 1).padStart(4, '0')}`;

    const totalAmount = subtotal - Number(discount) + Number(tax);

    const sale = await Sale.create({
      invoiceNo,
      cashier: req.user._id,
      customer: customer || undefined,
      items: processedItems,
      subtotal,
      discount: Number(discount),
      tax: Number(tax),
      totalAmount,
      paymentMethod,
    });

    res.status(201).json(sale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getSales = async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate('cashier', 'name')
      .populate('customer', 'name')
      .sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMySales = async (req, res) => {
  try {
    const sales = await Sale.find({ cashier: req.user._id }).sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('cashier', 'name')
      .populate('customer', 'name')
      .populate('items.product', 'name sku');
    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSaleStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const sale = await Sale.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true, runValidators: true }
    );
    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }
    res.json(sale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createSale,
  getSales,
  getMySales,
  getSaleById,
  updateSaleStatus,
};
