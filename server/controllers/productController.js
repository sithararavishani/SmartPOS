const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const sendLowStockEmail = require('../utils/sendLowStockEmail');
const logAudit = require('../utils/logAudit');

const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    await logAudit(req, 'CREATE', 'Product', product._id, `Created product ${product.name}`);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getProducts = async (req, res) => {
  try {
    const { search, category, barcode, lowStock } = req.query;
    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    if (category) {
      filter.category = category;
    }
    if (barcode) {
      filter.barcode = barcode;
    }
    if (lowStock === 'true') {
      filter.$expr = { $lte: ['$stock', '$minStock'] };
    }

    const products = await Product.find(filter)
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    await logAudit(req, 'UPDATE', 'Product', product._id, `Updated product ${product.name}`);
    if (product.stock <= product.minStock) {
      sendLowStockEmail([product]).catch((err) =>
        console.error('Low stock alert error:', err.message)
      );
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    await logAudit(req, 'UPDATE', 'Product', product._id, `Updated product ${product.name}`);
    if (product.stock <= product.minStock) {
      sendLowStockEmail([product]).catch((err) =>
        console.error('Low stock alert error:', err.message)
      );
    }
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    await logAudit(req, 'DELETE', 'Product', product._id, `Deleted product ${product.name}`);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const adjustStock = async (req, res) => {
  try {
    const { type, quantity } = req.body;
    const qty = Number(quantity);
    if (!['IN', 'OUT'].includes(type) || !qty || qty <= 0) {
      return res.status(400).json({ message: 'Valid type (IN/OUT) and positive quantity required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (type === 'OUT' && product.stock < qty) {
      return res.status(400).json({ message: `Insufficient stock. Available: ${product.stock}` });
    }

    product.stock = type === 'IN' ? product.stock + qty : product.stock - qty;
    await product.save();

    await StockLog.create({
      product: product._id,
      type,
      quantity: qty,
      reason: 'adjustment',
      createdBy: req.user._id,
    });

    await logAudit(
      req,
      'STOCK_ADJUSTMENT',
      'Product',
      product._id,
      `Adjusted stock (${type} ${qty}) for ${product.name}`
    );

    if (product.stock <= product.minStock) {
      sendLowStockEmail([product]).catch((err) =>
        console.error('Low stock alert error:', err.message)
      );
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  adjustStock,
};
