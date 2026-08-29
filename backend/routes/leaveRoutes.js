const express = require("express");
const {
  createLeaveRequest,
  getMyLeaveRequests,
  getContractorLeaveRequests,
  approveLeave,
  rejectLeave,
} = require("../controllers/leaveController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createLeaveRequest);
router.get("/my", protect, getMyLeaveRequests);
router.get("/contractor", protect, getContractorLeaveRequests);
router.put("/:id/approve", protect, approveLeave);
router.put("/:id/reject", protect, rejectLeave);

module.exports = router;
