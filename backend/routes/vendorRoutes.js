const express = require("express");
const router = express.Router();
const { getDashboard, getProducts, addProduct } = require("../controllers/vendorController");
const { optionalAuth } = require("../middleware/authMiddleware");

router.get("/dashboard", optionalAuth, getDashboard);
router.get("/products", optionalAuth, getProducts);
router.post("/products", optionalAuth, addProduct);
router.get("/", optionalAuth, getDashboard);

module.exports = router;
