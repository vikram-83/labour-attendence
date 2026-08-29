const express = require("express");
const router = express.Router();
const { registerLabour, verifyOTP, login, me } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/register", registerLabour);
router.post("/verify-otp", verifyOTP);
router.post("/login", login);
router.get("/me", protect, me);

module.exports = router;