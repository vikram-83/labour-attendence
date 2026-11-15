const mongoose = require("mongoose");
const Vendor = require("../models/Vendor");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const MaterialRequest = require("../models/MaterialRequest");
const Invoice = require("../models/Invoice");

const isMongoConnected = () => mongoose.connection.readyState === 1;

async function findVendor(user) {
  if (isMongoConnected()) {
    return Vendor.findOne({ user: user.id });
  }

  async function findUser(user) {
    if (isMongoConnected()) {
      return User.findById(user.id);
    }
    return (global.__labourUsers || []).find((entry) => String(entry._id || entry.id) === String(user.id)) || null;
  }

  const vendors = global.__labourVendors || [];
  return vendors.find((vendor) =>
    String(vendor.user) === String(user.id) ||
    (user.email && vendor.email === user.email) ||
    (user.phone && vendor.phone === user.phone)
  ) || null;
}

function dashboardVendor(vendor) {
  return {
    vendorName: vendor.vendorName,
    businessName: vendor.businessName,
    ownerName: vendor.ownerName,
    phone: vendor.phone,
    email: vendor.email,
    city: vendor.city,
    status: vendor.status
  };
}

exports.getDashboard = async (req, res) => {
  try {
    const vendor = await findVendor(req.user);
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor profile not found" });
    }

    let products;
    let orders;
    let requests;
    let invoices;

    if (isMongoConnected()) {
      [products, orders, requests, invoices] = await Promise.all([
        Product.find({ vendor: vendor._id }).sort({ createdAt: -1 }),
        Order.find({ vendor: vendor._id }).sort({ createdAt: -1 }).populate("contractor", "contractorName companyName"),
        MaterialRequest.find({ vendor: vendor._id }).sort({ createdAt: -1 }).populate("contractor"),
        Invoice.find({ vendor: vendor._id }).sort({ createdAt: -1 })
      ]);
    } else {
      const vendorId = String(vendor._id);
      products = (global.__labourVendorProducts || []).filter((item) => String(item.vendor) === vendorId);
      orders = (global.__labourVendorOrders || []).filter((item) => String(item.vendor) === vendorId);
      requests = (global.__labourVendorRequests || []).filter((item) => String(item.vendor) === vendorId);
      invoices = (global.__labourVendorInvoices || []).filter((item) => String(item.vendor) === vendorId);
    }

    const pendingStatuses = new Set(["Received", "Processing"]);
    const pendingPaymentStatuses = new Set(["Pending", "Partially Paid"]);
    const totalRevenue = orders
      .filter((order) => order.paymentStatus === "Paid")
      .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
    const pendingPayments = orders
      .filter((order) => pendingPaymentStatuses.has(order.paymentStatus))
      .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

    return res.status(200).json({
      success: true,
      vendor: dashboardVendor(vendor),
      stats: {
        totalProducts: products.length,
        totalOrders: orders.length,
        pendingOrders: orders.filter((order) => pendingStatuses.has(order.status)).length,
        totalRevenue,
        pendingPayments,
        deliveredOrders: orders.filter((order) => order.status === "Delivered").length
      },
      products,
      orders,
      requests,
      invoices
    });
  } catch (error) {
    console.error("Vendor dashboard error:", error);
    return res.status(500).json({ success: false, message: "Failed to load vendor dashboard" });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const vendor = await findVendor(req.user);
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor profile not found" });
    }

    const data = isMongoConnected()
      ? await Product.find({ vendor: vendor._id }).sort({ createdAt: -1 })
      : (global.__labourVendorProducts || []).filter((item) => String(item.vendor) === String(vendor._id));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Vendor products error:", error);
    return res.status(500).json({ success: false, message: "Failed to load products" });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const [vendor, user] = await Promise.all([findVendor(req.user), findUser(req.user)]);
    if (!vendor || !user) {
      return res.status(404).json({ success: false, message: "Vendor profile not found" });
    }

    return res.status(200).json({
      success: true,
      vendor: {
        ...dashboardVendor(vendor),
        vendorId: vendor.vendorId,
        fullAddress: vendor.fullAddress,
        landmark: vendor.landmark,
        pincode: vendor.pincode,
        gstNumber: vendor.gstNumber,
        panNumber: vendor.panNumber,
        tradeLicenseNumber: vendor.tradeLicenseNumber,
        accountHolderName: vendor.accountHolderName,
        bankName: vendor.bankName,
        accountNumber: vendor.accountNumber,
        ifscCode: vendor.ifscCode,
        accountType: vendor.accountType,
        bankBranch: vendor.bankBranch
      },
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone || user.mobile
      },
      createdAt: vendor.createdAt || user.createdAt
    });
  } catch (error) {
    console.error("Vendor profile read error:", error);
    return res.status(500).json({ success: false, message: "Failed to load vendor profile" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const [vendor, user] = await Promise.all([findVendor(req.user), findUser(req.user)]);
    if (!vendor || !user) {
      return res.status(404).json({ success: false, message: "Vendor profile not found" });
    }

    const { ownerName, businessName, city, state, pincode, fullAddress, landmark } = req.body;
    const updates = {};
    for (const [field, value] of Object.entries({ ownerName, businessName, city, state, pincode, fullAddress, landmark })) {
      if (value !== undefined) {
        if (typeof value !== "string") {
          return res.status(400).json({ success: false, message: `${field} must be a string` });
        }
        updates[field] = value.trim();
      }
    }

    if (!updates.ownerName || !updates.businessName || !updates.city || !updates.state || !updates.pincode || !updates.fullAddress) {
      return res.status(400).json({
        success: false,
        message: "Name, business, full address, city, state, and postal code are required"
      });
    }

    if (!/^\d{4,10}$/.test(updates.pincode)) {
      return res.status(400).json({ success: false, message: "Enter a valid postal code" });
    }

    if (isMongoConnected()) {
      Object.assign(vendor, updates);
      user.name = updates.ownerName;
      await Promise.all([vendor.save(), user.save()]);
    } else {
      Object.assign(vendor, updates);
      user.name = updates.ownerName;
    }

    return res.status(200).json({
      success: true,
      message: "Vendor profile updated",
      vendor: {
        ...dashboardVendor(vendor),
        vendorId: vendor.vendorId,
        fullAddress: vendor.fullAddress,
        landmark: vendor.landmark,
        pincode: vendor.pincode,
        state: vendor.state,
        gstNumber: vendor.gstNumber,
        panNumber: vendor.panNumber,
        tradeLicenseNumber: vendor.tradeLicenseNumber,
        businessRegistrationNumber: vendor.businessRegistrationNumber,
        accountHolderName: vendor.accountHolderName,
        bankName: vendor.bankName,
        accountNumber: vendor.accountNumber,
        ifscCode: vendor.ifscCode,
        accountType: vendor.accountType,
        bankBranch: vendor.bankBranch,
        upiId: vendor.upiId
      },
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone || user.mobile
      },
      createdAt: vendor.createdAt || user.createdAt
    });
  } catch (error) {
    console.error("Vendor profile update error:", error);
    return res.status(500).json({ success: false, message: "Failed to update vendor profile" });
  }
};

exports.updateBankDetails = async (req, res) => {
  try {
    const vendor = await findVendor(req.user);
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor profile not found" });
    }

    const { accountHolderName, bankName, accountNumber, ifscCode, accountType, bankBranch, upiId } = req.body;
    const fields = { accountHolderName, bankName, accountNumber, ifscCode, accountType, bankBranch, upiId };
    for (const [field, value] of Object.entries(fields)) {
      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({ success: false, message: `${field} must be a string` });
      }
    }

    const updates = Object.fromEntries(
      Object.entries(fields)
        .filter(([, value]) => value !== undefined)
        .map(([field, value]) => [field, value.trim()])
    );
    if (
      !updates.accountHolderName ||
      !updates.bankName ||
      !updates.accountNumber ||
      !updates.ifscCode ||
      !updates.accountType
    ) {
      return res.status(400).json({ success: false, message: "Complete all required bank account fields" });
    }
    if (!/^\d{6,24}$/.test(updates.accountNumber)) {
      return res.status(400).json({ success: false, message: "Enter a valid bank account number" });
    }
    updates.ifscCode = updates.ifscCode.toUpperCase();
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(updates.ifscCode)) {
      return res.status(400).json({ success: false, message: "Enter a valid IFSC code" });
    }
    if (!["Current Account", "Savings Account"].includes(updates.accountType)) {
      return res.status(400).json({ success: false, message: "Select a valid bank account type" });
    }

    if (isMongoConnected()) {
      Object.assign(vendor, updates);
      await vendor.save();
    } else {
      Object.assign(vendor, updates);
    }

    return res.status(200).json({ success: true, message: "Bank account details updated" });
  } catch (error) {
    console.error("Vendor bank details update error:", error);
    return res.status(500).json({ success: false, message: "Failed to update bank account details" });
  }
};

exports.addProduct = async (req, res) => {
  try {
    const vendor = await findVendor(req.user);
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor profile not found" });
    }

    const { name, category, unit, price, stock, description, image, isAvailable } = req.body;
    const parsedPrice = Number(price);
    const parsedStock = stock === undefined ? 100 : Number(stock);
    if (
      typeof name !== "string" ||
      !name.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isFinite(parsedStock) ||
      parsedStock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Product name, a non-negative price, and a non-negative stock quantity are required"
      });
    }

    const productData = {
      vendor: vendor._id,
      vendorId: vendor.vendorId,
      name: name.trim(),
      category: typeof category === "string" ? category.trim() : undefined,
      unit: typeof unit === "string" ? unit.trim() : undefined,
      price: parsedPrice,
      stock: parsedStock,
      description: typeof description === "string" ? description.trim() : undefined,
      image: typeof image === "string" ? image.trim() : undefined,
      isAvailable: typeof isAvailable === "boolean" ? isAvailable : true
    };

    const saved = isMongoConnected()
      ? await Product.create(productData)
      : { ...productData, _id: `prod-${Date.now()}` };

    if (!isMongoConnected()) {
      global.__labourVendorProducts = global.__labourVendorProducts || [];
      global.__labourVendorProducts.push(saved);
    }

    return res.status(201).json({ success: true, message: "Product added", data: saved });
  } catch (error) {
    console.error("Vendor product create error:", error);
    return res.status(500).json({ success: false, message: "Failed to add product" });
  }
};

exports.getInvoices = async (req, res) => {
  try {
    const vendor = await findVendor(req.user);
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor profile not found" });
    }

    const data = isMongoConnected()
      ? await Invoice.find({ vendor: vendor._id }).sort({ createdAt: -1 })
      : (global.__labourVendorInvoices || []).filter((item) => String(item.vendor) === String(vendor._id));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Vendor invoices error:", error);
    return res.status(500).json({ success: false, message: "Failed to load invoices" });
  }
};
