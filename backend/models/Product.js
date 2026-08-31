const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor"
    },
    vendorId: String,
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      default: "General Construction"
    },
    unit: {
      type: String,
      default: "Unit" // e.g., Bag, Ton, Piece, Liter
    },
    price: {
      type: Number,
      required: true,
      default: 0
    },
    stock: {
      type: Number,
      default: 100
    },
    description: String,
    image: String,
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
