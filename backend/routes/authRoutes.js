const express = require("express");
const router = express.Router();
const {
  sendOTP,
  verifyOTP,
  register,
  registerCompany,
  registerContractor,
  registerLabour,
  registerVendor,
  login,
  me,
  changePassword,
  forgotPassword,
  resetPassword,
  logout
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// OTP routes
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);

// Registration routes
router.post("/register", register);
router.post("/register/company", registerCompany);
router.post("/register/contractor", registerContractor);
router.post("/register/labour", registerLabour);
router.post("/register/vendor", registerVendor);

// Authentication & Session routes
router.post("/login", login);
router.get("/me", protect, me);
router.post("/change-password", protect, changePassword);
router.post("/logout", logout);

// Password recovery routes
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;