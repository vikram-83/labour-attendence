const express = require("express");
const router = express.Router();
const { getDashboard } = require("../controllers/labourDashboardController");
const { optionalAuth } = require("../middleware/authMiddleware");

router.get("/", optionalAuth, getDashboard);
router.get("/:employeeId", optionalAuth, getDashboard);
router.get("/labour/:labourId", optionalAuth, getDashboard);

module.exports = router;