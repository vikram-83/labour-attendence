const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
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
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order"
    },
    amount: {
      type: Number,
      required: true
    },
    tax: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    },
    dueDate: Date,
    status: {
      type: String,
      enum: ["Unpaid", "Paid", "Overdue", "Draft"],
      default: "Unpaid"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Invoice || mongoose.model("Invoice", invoiceSchema);
