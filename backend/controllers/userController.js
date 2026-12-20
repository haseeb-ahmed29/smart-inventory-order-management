const User = require("../models/User");
const Order = require("../models/Order");

exports.getAllUsers = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 }).lean();
    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: "$user",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: { $cond: [{ $ne: ["$status", "Cancelled"] }, "$totalAmount", 0] } },
        },
      },
    ]);

    const statMap = {};
    orderStats.forEach((s) => {
      if (s._id) statMap[s._id.toString()] = s;
    });

    const enriched = users.map((u) => ({
      ...u,
      orderCount: statMap[u._id.toString()]?.orderCount || 0,
      totalSpent: Number((statMap[u._id.toString()]?.totalSpent || 0).toFixed(2)),
    }));

    res.json(enriched);
  } catch (error) {
    next(error);
  }
};

exports.getUserDetails = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password").lean();
    if (!user) return res.status(404).json({ message: "User not found." });
    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(10);
    res.json({ user, orders });
  } catch (error) {
    next(error);
  }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot deactivate your own admin account." });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({
      message: `User account ${user.isActive ? "activated" : "deactivated"} successfully.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot delete your own account." });
    }
    await user.deleteOne();
    res.json({ message: "User deleted successfully." });
  } catch (error) {
    next(error);
  }
};
