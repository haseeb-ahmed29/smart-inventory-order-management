const Product = require("../models/Product");
const { cloudinary, uploadBufferToCloudinary } = require("../config/cloudinary");

exports.getProducts = async (req, res, next) => {
  try {
    const { search, category, stock, sort } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ];
    }
    if (category && category !== "all") {
      filter.category = category;
    }
    if (stock === "in_stock") filter.quantity = { $gt: 0 };
    if (stock === "low_stock") filter.quantity = { $gt: 0, $lte: 5 };
    if (stock === "out_of_stock") filter.quantity = 0;

    let sortObj = { createdAt: -1 };
    if (sort === "price_asc") sortObj = { price: 1 };
    if (sort === "price_desc") sortObj = { price: -1 };
    if (sort === "name_asc") sortObj = { name: 1 };

    const products = await Product.find(filter).populate("category", "name").sort(sortObj);
    res.json(products);
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("category", "name");
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, quantity, category, sku, imageUrl } = req.body;
    if (!name || !description || price === undefined || quantity === undefined || !category) {
      return res.status(400).json({ message: "All required product fields must be provided." });
    }

    let image = imageUrl || undefined;
    let imagePublicId = "";

    if (req.file) {
      if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
        const uploaded = await uploadBufferToCloudinary(req.file.buffer);
        image = uploaded.secure_url;
        imagePublicId = uploaded.public_id;
      } else {
        // Fallback base64 data URI if Cloudinary credentials are not set yet
        image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
      }
    }

    const product = await Product.create({
      name,
      sku: sku || undefined,
      description,
      price: Number(price),
      quantity: Number(quantity),
      category,
      ...(image ? { image } : {}),
      imagePublicId,
    });

    const populated = await product.populate("category", "name");
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });

    const { name, description, price, quantity, category, sku, imageUrl } = req.body;
    if (name) product.name = name;
    if (sku) product.sku = sku;
    if (description) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (quantity !== undefined) product.quantity = Number(quantity);
    if (category) product.category = category;

    if (req.file) {
      if (product.imagePublicId && process.env.CLOUDINARY_CLOUD_NAME) {
        try {
          await cloudinary.uploader.destroy(product.imagePublicId);
        } catch (e) {}
      }
      if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
        const uploaded = await uploadBufferToCloudinary(req.file.buffer);
        product.image = uploaded.secure_url;
        product.imagePublicId = uploaded.public_id;
      } else {
        product.image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
      }
    } else if (imageUrl) {
      product.image = imageUrl;
    }

    await product.save();
    const populated = await product.populate("category", "name");
    res.json(populated);
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });

    if (product.imagePublicId && process.env.CLOUDINARY_CLOUD_NAME) {
      try {
        await cloudinary.uploader.destroy(product.imagePublicId);
      } catch (e) {}
    }

    await product.deleteOne();
    res.json({ message: "Product deleted successfully." });
  } catch (error) {
    next(error);
  }
};
