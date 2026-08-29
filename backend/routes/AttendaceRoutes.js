const express = require("express");

const router = express.Router();

const {
  getTodayAttendance,
  checkIn,
  checkOut,
  getAttendanceHistory,
  getAttendanceSummary,
  getAttendanceById,
  createManualAttendance,
  updateAttendance,
  deleteAttendance,
} = require("../controllers/attendanceController");

/*
|--------------------------------------------------------------------------
| Labour Attendance Routes
|--------------------------------------------------------------------------
*/

/*
 * Today's attendance
 * GET /api/attendance/today/LABOUR_ID
 */
router.get(
  "/today/:labourId",
  getTodayAttendance
);

/*
 * Check-in
 * POST /api/attendance/check-in
 */
router.post(
  "/check-in",
  checkIn
);

/*
 * Check-out
 * POST /api/attendance/check-out
 */
router.post(
  "/check-out",
  checkOut
);

/*
 * Attendance history
 * GET /api/attendance/history/LABOUR_ID
 *
 * Optional:
 * ?month=8&year=2026&page=1&limit=30
 */
router.get(
  "/history/:labourId",
  getAttendanceHistory
);

/*
 * Monthly summary
 * GET /api/attendance/summary/LABOUR_ID
 *
 * Example:
 * ?month=8&year=2026
 */
router.get(
  "/summary/:labourId",
  getAttendanceSummary
);

/*
 * Get single attendance
 * GET /api/attendance/:id
 */
router.get(
  "/:id",
  getAttendanceById
);

/*
 * Manual attendance
 * POST /api/attendance/manual
 */
router.post(
  "/manual",
  createManualAttendance
);

/*
 * Update attendance
 * PUT /api/attendance/:id
 */
router.put(
  "/:id",
  updateAttendance
);

/*
 * Delete attendance
 * DELETE /api/attendance/:id
 */
router.delete(
  "/:id",
  deleteAttendance
);

module.exports = router;