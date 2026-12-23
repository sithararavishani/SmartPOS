const Purchase = require('../models/Purchase');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const logAudit = require('../utils/logAudit');

const createPurchase = async (req, res) => {
  try {
    const { supplier, items, totalAmount, purchaseDate } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Purchase items are required' });
    }

    const computedTotal =
      totalAmount !== undefined
        ? totalAmount
        : items.reduce((sum, item) => sum + item.costPrice * item.quantity, 0);

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }
      product.stock += Number(item.quantity);
      await product.save();

      await StockLog.create({
        product: product._id,
        type: 'IN',
        quantity: Number(item.quantity),
        reason: 'purchase',
        createdBy: req.user._id,
      });
    }

    const purchase = await Purchase.create({
      supplier,
      items,
      totalAmount: computedTotal,
      purchaseDate: purchaseDate || Date.now(),
      createdBy: req.user._id,
    });

    await logAudit(
      req,
      'CREATE',
      'Purchase',
      purchase._id,
      `Created purchase for $${computedTotal.toFixed(2)}`
    );

    res.status(201).json(purchase);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find()
      .populate('supplier', 'name')
      .populate('items.product', 'name sku')
      .sort({ createdAt: -1 });
    res.json(purchases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPurchaseById = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('supplier', 'name')
      .populate('items.product', 'name sku');
    if (!purchase) {
      return res.status(404).json({ message: 'Purchase not found' });
    }
    res.json(purchase);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPurchase,
  getPurchases,
  getPurchaseById,
};
