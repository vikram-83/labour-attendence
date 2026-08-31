const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },
    mobile: {
      type: String,
      sparse: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["admin", "company", "contractor", "labour", "vendor"],
      default: "labour",
      required: true
    },
    employeeId: String,
    profileImage: String,
    isActive: {
      type: Boolean,
      default: true
    },
    verified: {
      type: Boolean,
      default: true
    },
    companyProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company"
    },
    contractorProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },
    labourProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour"
    },
    vendorProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor"
    },
    lastLogin: Date
  },
  {
    timestamps: true
  }
);

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.models.User || mongoose.model("User", userSchema);