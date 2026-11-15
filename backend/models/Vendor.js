const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    vendorId: {
      type: String,
      unique: true,
      sparse: true
    },
    vendorName: {
      type: String,
      required: true,
      trim: true
    },
    businessName: {
      type: String,
      required: true,
      trim: true
    },
    ownerName: {
      type: String,
      trim: true
    },
    businessType: {
      type: String,
      default: "Material Supplier"
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    alternatePhone: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      trim: true
    },
    website: String,
    country: {
      type: String,
      default: "India"
    },
    state: String,
    district: String,
    city: String,
    village: String,
    pincode: String,
    fullAddress: String,
    landmark: String,
    deliveryRadiusKM: {
      type: Number,
      default: 50
    },
    gstNumber: String,
    panNumber: String,
    tradeLicenseNumber: String,
    businessRegistrationNumber: String,
    experienceYears: {
      type: Number,
      default: 0
    },
    accountHolderName: String,
    bankName: String,
    accountNumber: String,
    ifscCode: String,
    accountType: {
      type: String,
      enum: ["Current Account", "Savings Account", ""],
      default: ""
    },
    bankBranch: String,
    upiId: String,
    hasOwnVehicle: {
      type: Boolean,
      default: false
    },
    availableVehicles: {
      type: [String],
      default: []
    },
    homeDeliveryAvailable: {
      type: Boolean,
      default: true
    },
    deliveryCharges: {
      type: Number,
      default: 0
    },
    categories: {
      type: [String],
      default: ["Cement", "Steel", "Bricks", "Sand", "Aggregates", "Paint", "Hardware", "Electrical"]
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

module.exports = mongoose.models.Vendor || mongoose.model("Vendor", vendorSchema);
