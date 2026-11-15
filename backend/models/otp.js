const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  identifier: {
    type: String,
    required: true,
    index: true,
    trim: true,
    lowercase: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  otp: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ["registration", "login", "reset", "verification"],
    default: "registration"
  },
  verifiedAt: {
    type: Date,
    default: null
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 10 * 60 * 1000), // 10 mins
    index: { expires: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.models.OTP || mongoose.model("OTP", otpSchema);