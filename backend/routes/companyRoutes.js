const express = require("express");
const router = express.Router();
const { getDashboard, getProjects } = require("../controllers/companyController");
const { optionalAuth } = require("../middleware/authMiddleware");

router.get("/dashboard", optionalAuth, getDashboard);
router.get("/projects", optionalAuth, getProjects);
router.get("/", optionalAuth, getDashboard);

module.exports = router;
