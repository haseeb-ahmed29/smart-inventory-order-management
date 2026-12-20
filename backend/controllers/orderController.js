const Order = require("../models/Order");
const Product = require("../models/Product");
const { sendOrderConfirmationEmail, sendOrderStatusUpdateEmail } = require("../utils/sendEmail");

// @desc    Place new order (User)
// @route   POST /api/orders
exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, contactPhone, notes } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }
    if (!shippingAddress || !contactPhone) {
      return res.status(400).json({ message: "Shipping address and contact phone are required." });
    }

    const orderItems = [];
    let totalAmount = 0;

    // Validate stock first
    for (const cartItem of items) {
      const product = await Product.findById(cartItem.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found.` });
      }
      const qty = Number(cartItem.quantity);
      if (qty < 1 || product.quantity < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.quantity}`,
        });
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: qty,
      });
      totalAmount += product.price * qty;
    }

    // Deduct stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { quantity: -item.quantity } });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      shippingAddress,
      contactPhone,
      notes: notes || "",
    });

    try {
      await sendOrderConfirmationEmail(req.user, order);
    } catch (emailErr) {
      console.error("Order confirmation email failed:", emailErr.message);
    }

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== "All") {
      filter.status = status;
    }
    let orders = await Order.find(filter)
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    if (search) {
      const q = search.toLowerCase();
      orders = orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          (o.user && o.user.name.toLowerCase().includes(q)) ||
          (o.user && o.user.email.toLowerCase().includes(q))
      );
    }

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order details
// @route   GET /api/orders/:id
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email phone address");
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (req.user.role !== "admin" && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to view this order." });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Order not found." });

    const prevStatus = order.status;
    // Restore stock if newly cancelled
    if (prevStatus !== "Cancelled" && status === "Cancelled") {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { quantity: item.quantity } });
      }
    }
    // Re-deduct stock if revived from Cancelled
    if (prevStatus === "Cancelled" && status !== "Cancelled") {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { quantity: -item.quantity } });
      }
    }

    order.status = status;
    await order.save();

    if (order.user && prevStatus !== status) {
      try {
        await sendOrderStatusUpdateEmail(order.user, order);
      } catch (emailErr) {
        console.error("Order status email failed:", emailErr.message);
      }
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel own pending order (User)
// @route   PUT /api/orders/:id/cancel
exports.cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to cancel this order." });
    }
    if (order.status !== "Pending") {
      return res.status(400).json({ message: "Only Pending orders can be cancelled." });
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { quantity: item.quantity } });
    }

    order.status = "Cancelled";
    await order.save();

    try {
      await sendOrderStatusUpdateEmail(req.user, order);
    } catch (emailErr) {
      console.error("Cancel email failed:", emailErr.message);
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};
