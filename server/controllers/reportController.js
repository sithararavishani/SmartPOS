const { Parser } = require('json2csv');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const AuditLog = require('../models/AuditLog');

const getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, totalProducts, totalCustomers, salesAgg, lowStockCount] =
      await Promise.all([
        Sale.countDocuments(),
        Product.countDocuments(),
        Customer.countDocuments(),
        Sale.aggregate([
          { $match: { orderStatus: 'Completed' } },
          { $group: { _id: null, totalSales: { $sum: '$totalAmount' } } },
        ]),
        Product.countDocuments({ $expr: { $lte: ['$stock', '$minStock'] } }),
      ]);

    const totalSales = salesAgg.length > 0 ? salesAgg[0].totalSales : 0;

    res.json({
      totalOrders,
      totalProducts,
      totalCustomers,
      totalSales,
      lowStockCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSalesReport = async (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    const now = new Date();
    let startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (period === 'weekly') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const result = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          orderStatus: 'Completed',
        },
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json(
      result.length > 0
        ? { totalSales: result[0].totalSales, count: result[0].count }
        : { totalSales: 0, count: 0 }
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCashierSummary = async (req, res) => {
  try {
    const dateStr = req.query.date;
    const targetDate = dateStr ? new Date(dateStr) : new Date();
    const startOfDay = new Date(
      targetDate.getFullYear(),
      targetDate.getMonth(),
      targetDate.getDate()
    );
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const summary = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay, $lt: endOfDay },
          orderStatus: 'Completed',
        },
      },
      {
        $group: {
          _id: '$cashier',
          totalSales: { $sum: '$totalAmount' },
          saleCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'cashierInfo',
        },
      },
      {
        $unwind: { path: '$cashierInfo', preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          _id: 1,
          name: '$cashierInfo.name',
          totalSales: 1,
          saleCount: 1,
        },
      },
    ]);

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const topProducts = await Sale.aggregate([
      { $match: { orderStatus: 'Completed' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: {
            $sum: { $multiply: ['$items.price', '$items.quantity'] },
          },
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productInfo',
        },
      },
      {
        $unwind: { path: '$productInfo', preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          _id: 1,
          name: '$productInfo.name',
          totalQuantity: 1,
          totalRevenue: 1,
        },
      },
    ]);

    res.json(topProducts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLowStockReport = async (req, res) => {
  try {
    const products = await Product.find({
      $expr: { $lte: ['$stock', '$minStock'] },
    }).populate('category', 'name');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const exportSalesCsv = async (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    const now = new Date();
    let startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (period === 'weekly') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const sales = await Sale.find({ createdAt: { $gte: startDate } })
      .populate('cashier', 'name')
      .populate('customer', 'name')
      .sort({ createdAt: -1 });

    const rows = sales.map((s) => ({
      invoiceNo: s.invoiceNo,
      date: new Date(s.createdAt).toISOString(),
      cashier: s.cashier?.name || '-',
      customer: s.customer?.name || 'Walk-in',
      total: Number(s.totalAmount).toFixed(2),
      status: s.orderStatus,
    }));

    const parser = new Parser({
      fields: ['invoiceNo', 'date', 'cashier', 'customer', 'total', 'status'],
    });
    const csv = parser.parse(rows);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=sales-${period}.csv`
    );
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const exportProductsCsv = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    const rows = products.map((p) => ({
      name: p.name,
      sku: p.sku,
      barcode: p.barcode || '',
      price: p.price,
      costPrice: p.costPrice ?? 0,
      stock: p.stock,
      minStock: p.minStock,
      category: p.category?.name || '',
    }));

    const parser = new Parser({
      fields: [
        'name',
        'sku',
        'barcode',
        'price',
        'costPrice',
        'stock',
        'minStock',
        'category',
      ],
    });
    const csv = parser.parse(rows);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=products.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getSalesReport,
  getCashierSummary,
  getTopProducts,
  getLowStockReport,
  exportSalesCsv,
  exportProductsCsv,
  getAuditLogs,
};
