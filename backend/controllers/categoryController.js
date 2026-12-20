const Category = require("../models/Category");
const Product = require("../models/Product");

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 }).lean();
    const counts = await Product.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => {
      if (c._id) countMap[c._id.toString()] = c.count;
    });

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap[cat._id.toString()] || 0,
    }));
    res.json(enriched);
  } catch (error) {
    next(error);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required." });
    }
    const exists = await Category.findOne({ name: new RegExp(`^${name.trim()}$`, "i") });
    if (exists) {
      return res.status(400).json({ message: "Category already exists." });
    }
    const category = await Category.create({ name: name.trim(), description: description || "" });
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found." });

    if (name) category.name = name.trim();
    if (description !== undefined) category.description = description.trim();
    await category.save();
    res.json(category);
  } catch (error) {
    next(error);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found." });

    const linkedProducts = await Product.countDocuments({ category: category._id });
    if (linkedProducts > 0) {
      return res.status(400).json({
        message: `Cannot delete category with ${linkedProducts} linked product(s). Reassign or delete them first.`,
      });
    }

    await category.deleteOne();
    res.json({ message: "Category deleted successfully." });
  } catch (error) {
    next(error);
  }
};
