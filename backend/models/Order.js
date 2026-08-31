const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
      sparse: true
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor"
    },
    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project"
    },
    items: [
      {
        productName: String,
        quantity: Number,
        unitPrice: Number,
        totalPrice: Number
      }
    ],
    totalAmount: {
      type: Number,
      required: true,
      default: 0
    },
    status: {
      type: String,
      enum: ["Received", "Processing", "Dispatched", "Delivered", "Cancelled"],
      default: "Received"
    },
    deliveryAddress: String,
    deliveryDate: Date,
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Partially Paid"],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);
