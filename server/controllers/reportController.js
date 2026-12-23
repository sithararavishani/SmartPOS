const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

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

module.exports = {
  getDashboardStats,
  getSalesReport,
  getCashierSummary,
  getTopProducts,
  getLowStockReport,
};
