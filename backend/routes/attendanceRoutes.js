const express = require("express");
const router = express.Router();
const {
  getTodayAttendance,
  checkIn,
  checkOut,
  getAttendanceHistory,
  getAttendanceSummary,
  getAllAttendance,
  getAttendanceById,
  createManualAttendance,
  updateAttendance,
  deleteAttendance
} = require("../controllers/attendanceController");
const { optionalAuth } = require("../middleware/authMiddleware");

// Specific routes
router.get("/today", optionalAuth, getTodayAttendance);
router.get("/today/:labourId", getTodayAttendance);
router.post("/check-in", optionalAuth, checkIn);
router.post("/check-out", optionalAuth, checkOut);
router.get("/history/:labourId", getAttendanceHistory);
router.get("/summary/:labourId", getAttendanceSummary);
router.get("/all", getAllAttendance);
router.post("/manual", createManualAttendance);

// Single record routes
router.get("/:id", getAttendanceById);
router.put("/:id", updateAttendance);
router.delete("/:id", deleteAttendance);

module.exports = router;