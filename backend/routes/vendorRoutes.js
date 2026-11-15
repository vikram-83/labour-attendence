const express = require("express");
const router = express.Router();
const {
  getDashboard,
  getProducts,
  addProduct,
  getInvoices,
  getProfile,
  updateProfile,
  updateBankDetails
} = require("../controllers/vendorController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

router.use(protect, allowRoles("vendor"));
router.get("/dashboard", getDashboard);
router.get("/profile", getProfile);
router.patch("/profile", updateProfile);
router.patch("/profile/bank", updateBankDetails);
router.get("/products", getProducts);
router.post("/products", addProduct);
router.get("/invoices", getInvoices);
router.get("/", getDashboard);

module.exports = router;
