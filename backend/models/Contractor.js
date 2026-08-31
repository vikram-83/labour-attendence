const mongoose = require("mongoose");

const contractorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    contractorName: {
      type: String,
      required: true,
      trim: true
    },
    companyName: {
      type: String,
      trim: true
    },
    ownerName: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    mobile: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    gst: {
      type: String,
      trim: true
    },
    pan: {
      type: String,
      trim: true
    },
    registrationNo: {
      type: String,
      trim: true
    },
    specialization: {
      type: String,
      default: "Civil Construction"
    },
    industry: {
      type: String,
      default: "Construction"
    },
    address: String,
    city: String,
    district: String,
    state: String,
    pincode: String,
    logo: String,
    license: String,
    activeWorkersCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ["active", "pending", "suspended"],
      default: "active"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Contractor || mongoose.model("Contractor", contractorSchema);
