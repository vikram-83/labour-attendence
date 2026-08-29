const LeaveRequest = require("../models/LeaveRequest");

const getUserId = (req) => req.user?.id || req.user?._id || req.body.labourId;

exports.createLeaveRequest = async (req, res, next) => {
  try {
    const { date, reason, contractorId } = req.body;
    const labourId = getUserId(req);
    if (!labourId || !date || !reason) {
      return res.status(400).json({ success: false, message: "labourId, date, and reason are required" });
    }

    const leave = await LeaveRequest.create({ labour: labourId, contractor: contractorId || null, date, reason });
    res.status(201).json({ success: true, data: leave });
  } catch (error) {
    next(error);
  }
};

exports.getMyLeaveRequests = async (req, res, next) => {
  try {
    const leaves = await LeaveRequest.find({ labour: getUserId(req) }).sort({ date: -1 });
    res.json({ success: true, data: leaves });
  } catch (error) {
    next(error);
  }
};

exports.getContractorLeaveRequests = async (req, res, next) => {
  try {
    const leaves = await LeaveRequest.find({ contractor: getUserId(req) }).sort({ date: -1 });
    res.json({ success: true, data: leaves });
  } catch (error) {
    next(error);
  }
};

const updateStatus = (status) => async (req, res, next) => {
  try {
    const update = { status };
    update[status === "approved" ? "approvedAt" : "rejectedAt"] = new Date();
    const leave = await LeaveRequest.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!leave) return res.status(404).json({ success: false, message: "Leave request not found" });
    res.json({ success: true, data: leave });
  } catch (error) {
    next(error);
  }
};

exports.approveLeave = updateStatus("approved");
exports.rejectLeave = updateStatus("rejected");
