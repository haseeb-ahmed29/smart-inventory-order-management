require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");

const seedData = async () => {
  try {
    await connectDB();

    // 1. Seed Admin Account
    let admin = await User.findOne({ email: "admin@smartinventory.com" });
    if (!admin) {
      admin = await User.create({
        name: "System Administrator",
        email: "admin@smartinventory.com",
        password: "Admin@123",
        role: "admin",
        phone: "+92 300 0000001",
        address: "Head Office, Karachi",
        isVerified: true,
        isActive: true,
      });
      console.log("Created Admin: admin@smartinventory.com / Admin@123");
    } else {
      console.log("Admin already exists: admin@smartinventory.com");
    }

    // 2. Seed Demo Customer Account
    let user = await User.findOne({ email: "user@smartinventory.com" });
    if (!user) {
      user = await User.create({
        name: "Demo Customer",
        email: "user@smartinventory.com",
        password: "User@123",
        role: "user",
        phone: "+92 300 1234567",
        address: "Block 6, PECHS, Karachi",
        isVerified: true,
        isActive: true,
      });
      console.log("Created Demo User: user@smartinventory.com / User@123");
    } else {
      console.log("Demo User already exists: user@smartinventory.com");
    }

    // 3. Seed Categories
    const categoryList = [
      { name: "Electronics", description: "Laptops, monitors, audio gear, and smart devices." },
      { name: "Office Supplies", description: "Ergonomic chairs, desks, and stationery." },
      { name: "Accessories", description: "Keyboards, mice, cables, and hubs." },
      { name: "Networking", description: "Routers, switches, and Wi-Fi extenders." },
    ];

    const categoryMap = {};
    for (const c of categoryList) {
      let doc = await Category.findOne({ name: c.name });
      if (!doc) doc = await Category.create(c);
      categoryMap[c.name] = doc._id;
    }

    // 4. Seed Sample Products (only if empty)
    const existingProducts = await Product.countDocuments();
    if (existingProducts === 0) {
      await Product.insertMany([
        {
          name: "ProBook 15 Wireless Laptop",
          sku: "ELEC-1001",
          description: "15.6-inch Full HD display, 16GB RAM, 512GB NVMe SSD, aluminum chassis.",
          price: 899.99,
          quantity: 14,
          category: categoryMap["Electronics"],
          image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80",
        },
        {
          name: "Noise-Cancelling Studio Headphones",
          sku: "ELEC-1002",
          description: "Active noise cancellation, 40-hour battery life, USB-C fast charging.",
          price: 149.5,
          quantity: 4,
          category: categoryMap["Electronics"],
          image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
        },
        {
          name: "Ergonomic Mesh Office Chair",
          sku: "OFFC-2001",
          description: "Breathable lumbar support, adjustable armrests, 360-degree swivel base.",
          price: 229.0,
          quantity: 9,
          category: categoryMap["Office Supplies"],
          image: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=600&q=80",
        },
        {
          name: "Mechanical RGB Keyboard",
          sku: "ACCS-3001",
          description: "Tactile brown switches, compact 87-key layout, detachable braided cable.",
          price: 79.99,
          quantity: 22,
          category: categoryMap["Accessories"],
          image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80",
        },
        {
          name: "Precision Wireless Mouse",
          sku: "ACCS-3002",
          description: "Dual-mode Bluetooth & 2.4GHz dongle, silent clicks, rechargeable battery.",
          price: 39.99,
          quantity: 3,
          category: categoryMap["Accessories"],
          image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80",
        },
        {
          name: "AX3000 Dual-Band Wi-Fi 6 Router",
          sku: "NETW-4001",
          description: "High-speed gigabit ports, OFDMA coverage for offices and homes.",
          price: 119.0,
          quantity: 12,
          category: categoryMap["Networking"],
          image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80",
        },
      ]);
      console.log("Seeded 6 sample products.");
    }

    console.log("Database seeding complete!");
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
};

seedData();
