const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      sparse: true
    },
    fromUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    toUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    amount: {
      type: Number,
      required: true
    },
    type: {
      type: String,
      enum: ["Labour Wage", "Material Invoice", "Advance", "Bonus"],
      default: "Labour Wage"
    },
    paymentMethod: {
      type: String,
      enum: ["UPI", "Bank Transfer", "Cash", "Cheque", "Card"],
      default: "UPI"
    },
    status: {
      type: String,
      enum: ["Success", "Pending", "Failed"],
      default: "Success"
    },
    referenceNote: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
