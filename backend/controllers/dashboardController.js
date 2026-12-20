const User = require("../models/User");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Order = require("../models/Order");

exports.getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalProducts,
      totalCategories,
      totalOrders,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      Product.countDocuments(),
      Category.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: "Pending" }),
      Order.countDocuments({ status: "Processing" }),
      Order.countDocuments({ status: "Shipped" }),
      Order.countDocuments({ status: "Delivered" }),
      Order.countDocuments({ status: "Cancelled" }),
      Product.find({ quantity: { $lte: 5 } }).populate("category", "name").sort({ quantity: 1 }).limit(6),
      Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(6),
    ]);

    const revenueAgg = await Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          avgOrderValue: { $avg: "$totalAmount" },
        },
      },
    ]);

    const deliveredRevAgg = await Order.aggregate([
      { $match: { status: "Delivered" } },
      { $group: { _id: null, deliveredRevenue: { $sum: "$totalAmount" } } },
    ]);

    const totalRevenue = Number((revenueAgg[0]?.totalRevenue || 0).toFixed(2));
    const avgOrderValue = Number((revenueAgg[0]?.avgOrderValue || 0).toFixed(2));
    const deliveredRevenue = Number((deliveredRevAgg[0]?.deliveredRevenue || 0).toFixed(2));

    res.json({
      counts: {
        totalUsers,
        totalProducts,
        totalCategories,
        totalOrders,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        cancelledOrders,
      },
      sales: {
        totalRevenue,
        deliveredRevenue,
        avgOrderValue,
      },
      statusBreakdown: [
        { status: "Pending", count: pendingOrders },
        { status: "Processing", count: processingOrders },
        { status: "Shipped", count: shippedOrders },
        { status: "Delivered", count: deliveredOrders },
        { status: "Cancelled", count: cancelledOrders },
      ],
      lowStockProducts,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};
