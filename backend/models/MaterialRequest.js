const mongoose = require("mongoose");

const materialRequestSchema = new mongoose.Schema(
  {
    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor"
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project"
    },
    materialName: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      default: 1
    },
    unit: {
      type: String,
      default: "Units"
    },
    urgent: {
      type: Boolean,
      default: false
    },
    estimatedCost: {
      type: Number,
      default: 0
    },
    deliveryDate: {
      type: Date
    },
    deliveryLocation: {
      type: String
    },
    status: {
      type: String,
      enum: ["pending", "approved", "dispatched", "delivered", "cancelled"],
      default: "pending"
    },
    remarks: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.MaterialRequest || mongoose.model("MaterialRequest", materialRequestSchema);
