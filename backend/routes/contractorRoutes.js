const express = require("express");
const router = express.Router();
const {
  getDashboard,
  getLabours,
  addLabour,
  getProjects,
  createProject
} = require("../controllers/contractorController");
const { optionalAuth } = require("../middleware/authMiddleware");

router.get("/dashboard", optionalAuth, getDashboard);
router.get("/labours", optionalAuth, getLabours);
router.post("/labours", optionalAuth, addLabour);
router.get("/projects", optionalAuth, getProjects);
router.post("/projects", optionalAuth, createProject);
router.get("/", optionalAuth, getDashboard);

module.exports = router;
