const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  expireAt: {
    type: Date,
    default: () => new Date(Date.now() + 5 * 60 * 1000), // Expires in 5 mins
    index: { expires: 0 }, // Auto-delete document upon expiration
  },
});

module.exports = mongoose.model("OTP", otpSchema);