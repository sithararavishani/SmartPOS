const PDFDocument = require('pdfkit');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const Customer = require('../models/Customer');
const sendLowStockEmail = require('../utils/sendLowStockEmail');
const logAudit = require('../utils/logAudit');

const createSale = async (req, res) => {
  try {
    const {
      items,
      customer,
      discount = 0,
      redeemPoints = 0,
      tax = 0,
      paymentMethod = 'Cash',
    } = req.body;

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

    const lowStockProducts = [];

    for (const item of processedItems) {
      const updatedProduct = await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (updatedProduct && updatedProduct.stock <= updatedProduct.minStock) {
        lowStockProducts.push(updatedProduct);
      }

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

    let customerDoc = null;
    const pointsToRedeem = Math.max(0, Math.floor(Number(redeemPoints || 0)));
    if (customer && pointsToRedeem > 0) {
      customerDoc = await Customer.findById(customer);
      if (!customerDoc) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      if ((customerDoc.loyaltyPoints || 0) < pointsToRedeem) {
        return res.status(400).json({
          message: `Insufficient loyalty points. Available: ${customerDoc.loyaltyPoints || 0}`,
        });
      }
    }

    const totalDiscount = Number(discount) + pointsToRedeem;
    const totalAmount = Math.max(0, subtotal - totalDiscount + Number(tax));

    const sale = await Sale.create({
      invoiceNo,
      cashier: req.user._id,
      customer: customer || undefined,
      items: processedItems,
      subtotal,
      discount: totalDiscount,
      redeemPoints: pointsToRedeem,
      tax: Number(tax),
      totalAmount,
      paymentMethod,
    });

    if (customer) {
      if (!customerDoc) {
        customerDoc = await Customer.findById(customer);
      }
      if (customerDoc) {
        const earnedPoints = Math.floor(totalAmount / 100);
        customerDoc.loyaltyPoints = Math.max(
          0,
          (customerDoc.loyaltyPoints || 0) - pointsToRedeem + earnedPoints
        );
        await customerDoc.save();
      }
    }

    if (lowStockProducts.length > 0) {
      sendLowStockEmail(lowStockProducts).catch((err) =>
        console.error('Low stock alert error:', err.message)
      );
    }

    await logAudit(
      req,
      'CREATE',
      'Sale',
      sale._id,
      `Created sale ${sale.invoiceNo} for $${sale.totalAmount.toFixed(2)}`
    );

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

const getSaleInvoicePdf = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('cashier', 'name')
      .populate('customer', 'name');

    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=invoice-${sale.invoiceNo}.pdf`
    );

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    doc.fontSize(20).text('SmartPOS', { align: 'left' });
    doc.fontSize(10).fillColor('#64748b').text('Business Management & POS System');
    doc.moveDown();

    doc.fillColor('#0f172a').fontSize(12);
    doc.text(`Invoice No: ${sale.invoiceNo}`);
    doc.text(`Date: ${new Date(sale.createdAt).toLocaleString()}`);
    doc.text(`Cashier: ${sale.cashier?.name || '-'}`);
    doc.text(`Customer: ${sale.customer?.name || 'Walk-in Customer'}`);
    doc.text(`Payment Method: ${sale.paymentMethod}`);
    doc.moveDown();

    doc.fontSize(11).text('Items:', { underline: true });
    doc.moveDown(0.5);

    sale.items.forEach((item) => {
      const lineTotal = (Number(item.price) * Number(item.quantity)).toFixed(2);
      doc
        .fontSize(10)
        .text(
          `${item.name}  |  $${Number(item.price).toFixed(2)} x ${item.quantity}  =  $${lineTotal}`
        );
    });

    doc.moveDown();
    doc.fontSize(11).text(`Subtotal: $${Number(sale.subtotal).toFixed(2)}`);
    doc.text(`Discount: -$${Number(sale.discount || 0).toFixed(2)}`);
    doc.text(`Tax: +$${Number(sale.tax || 0).toFixed(2)}`);
    doc.fontSize(13).text(`Total: $${Number(sale.totalAmount).toFixed(2)}`, {
      bold: true,
    });

    doc.end();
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

    await logAudit(
      req,
      'UPDATE_STATUS',
      'Sale',
      sale._id,
      `Updated sale ${sale.invoiceNo} status to ${orderStatus}`
    );

    res.json(sale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const refundSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }
    if (sale.orderStatus !== 'Completed') {
      return res.status(400).json({ message: 'Only completed sales can be refunded' });
    }

    for (const item of sale.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });

      await StockLog.create({
        product: item.product,
        type: 'IN',
        quantity: item.quantity,
        reason: 'adjustment',
        createdBy: req.user._id,
      });
    }

    sale.orderStatus = 'Refunded';
    await sale.save();

    await logAudit(
      req,
      'REFUND',
      'Sale',
      sale._id,
      `Refunded sale ${sale.invoiceNo} ($${Number(sale.totalAmount).toFixed(2)})`
    );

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
  getSaleInvoicePdf,
  updateSaleStatus,
  refundSale,
};
