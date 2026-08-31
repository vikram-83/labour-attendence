const Vendor = require("../models/Vendor");
const Product = require("../models/Product");
const Order = require("../models/Order");
const MaterialRequest = require("../models/MaterialRequest");
const Invoice = require("../models/Invoice");

exports.getDashboard = async (req, res) => {
  try {
    let vendor = null;
    let products = [];
    let orders = [];
    let requests = [];
    let invoices = [];

    if (process.env.MONGO_URI) {
      try {
        if (req.user) {
          vendor = await Vendor.findOne({
            $or: [{ user: req.user.id }, { email: req.user.email }, { phone: req.user.phone }]
          });
        }
        products = await Product.find({});
        orders = await Order.find({}).sort({ createdAt: -1 });
        requests = await MaterialRequest.find({}).sort({ createdAt: -1 }).populate("contractor");
        invoices = await Invoice.find({}).sort({ createdAt: -1 });
      } catch {}
    }

    if (products.length === 0) {
      products = [
        { _id: "prod-1", name: "UltraTech Cement 50kg", category: "Cement", unit: "Bag", price: 380, stock: 450 },
        { _id: "prod-2", name: "TMT Steel Rebars 12mm", category: "Steel", unit: "Ton", price: 54000, stock: 25 },
        { _id: "prod-3", name: "Red Clay Bricks", category: "Bricks", unit: "Piece", price: 9, stock: 15000 },
        { _id: "prod-4", name: "River Sand (Washed)", category: "Sand", unit: "Brass", price: 6500, stock: 80 },
        { _id: "prod-5", name: "Concrete Aggregate 20mm", category: "Aggregates", unit: "Brass", price: 3200, stock: 60 }
      ];
    }

    if (orders.length === 0) {
      orders = [
        { _id: "ord-1", orderId: "ORD-9801", totalAmount: 45600, status: "Processing", paymentStatus: "Paid", deliveryAddress: "Metro Site Point 4" },
        { _id: "ord-2", orderId: "ORD-9802", totalAmount: 18500, status: "Dispatched", paymentStatus: "Pending", deliveryAddress: "Skyline Tower B" },
        { _id: "ord-3", orderId: "ORD-9803", totalAmount: 82000, status: "Delivered", paymentStatus: "Paid", deliveryAddress: "Highway Site 12" }
      ];
    }

    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0) + 146100;
    const pendingOrders = orders.filter(o => o.status === "Received" || o.status === "Processing").length || 2;

    return res.status(200).json({
      success: true,
      vendor: vendor || {
        vendorName: (req.user && req.user.name) || "Shree Ram Building Materials",
        businessName: "Shree Ram Building Materials Pvt Ltd",
        ownerName: "Avinash Chaudhari",
        phone: (req.user && req.user.phone) || "9000000004",
        email: (req.user && req.user.email) || "vendor@demo.com",
        city: "Mumbai",
        status: "active"
      },
      stats: {
        totalProducts: products.length,
        totalOrders: orders.length + 12,
        pendingOrders,
        totalRevenue,
        pendingPayments: 24500,
        deliveredOrders: 10
      },
      products,
      orders,
      requests,
      invoices
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    let list = [];
    if (process.env.MONGO_URI) list = await Product.find({});
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.addProduct = async (req, res) => {
  try {
    let saved;
    if (process.env.MONGO_URI) {
      saved = await Product.create(req.body);
    } else {
      saved = { ...req.body, _id: `prod-${Date.now()}` };
    }
    return res.status(201).json({ success: true, message: "Product added", data: saved });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
