const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    companyName: {
      type: String,
      required: true,
      trim: true
    },
    ownerName: {
      type: String,
      required: true,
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
    gstCertificate: String,
    activeProjectsCount: {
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

module.exports = mongoose.models.Company || mongoose.model("Company", companySchema);
