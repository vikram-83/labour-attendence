const Attendance = require("../models/Attendance");
const Labour = require("../models/Labour");
const Project = require("../models/Project");

// In-memory attendance records fallback
const memoryAttendance = global.__labourAttendance || (global.__labourAttendance = []);

const getDayRange = (date = new Date()) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

const resolveLabourId = async (idOrUser) => {
  if (!idOrUser) return null;
  if (typeof idOrUser === "object" && idOrUser._id) return idOrUser._id;

  try {
    const labour = await Labour.findOne({
      $or: [
        { _id: idOrUser.match(/^[0-9a-fA-F]{24}$/) ? idOrUser : null },
        { user: idOrUser.match(/^[0-9a-fA-F]{24}$/) ? idOrUser : null },
        { labourId: idOrUser },
        { phone: idOrUser }
      ].filter(Boolean)
    });
    if (labour) return labour._id;
  } catch {}

  return idOrUser;
};

// ==========================================
// GET TODAY'S ATTENDANCE
// ==========================================
exports.getTodayAttendance = async (req, res, next) => {
  try {
    const rawLabourId = req.params.labourId || (req.user && req.user.id) || req.query.labourId;
    const labourId = await resolveLabourId(rawLabourId);

    const { start, end } = getDayRange();

    let attendance = null;

    if (process.env.MONGO_URI) {
      try {
        attendance = await Attendance.findOne({
          $or: [
            { labour: labourId },
            { employeeId: labourId }
          ],
          date: { $gte: start, $lte: end }
        })
          .populate("labour", "fullName name labourId dailyWage skills phone")
          .populate("project", "projectName siteName siteAddress");
      } catch (e) {
        console.warn("DB attendance lookup fallback:", e.message);
      }
    }

    if (!attendance) {
      attendance = memoryAttendance.find(
        (a) =>
          (String(a.labour) === String(labourId) || String(a.labourId) === String(labourId)) &&
          new Date(a.date) >= start &&
          new Date(a.date) <= end
      );
    }

    return res.status(200).json({
      success: true,
      data: attendance || null,
      message: attendance ? "Today attendance record found" : "No attendance marked for today"
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CHECK IN
// ==========================================
exports.checkIn = async (req, res, next) => {
  try {
    const {
      labourId,
      companyId,
      projectId,
      contractorId,
      shift = "General",
      dailyWage = 700,
      latitude,
      longitude,
      address,
      qrVerified = false,
      remarks = ""
    } = req.body;

    const targetLabourId = await resolveLabourId(labourId || (req.user && req.user.id));

    if (!targetLabourId) {
      return res.status(400).json({
        success: false,
        message: "labourId is required for check-in"
      });
    }

    const { start, end } = getDayRange();

    let attendance = null;

    if (process.env.MONGO_URI) {
      try {
        attendance = await Attendance.findOne({
          $or: [{ labour: targetLabourId }, { employeeId: targetLabourId }],
          date: { $gte: start, $lte: end }
        });
      } catch (e) {}
    }

    if (!attendance) {
      attendance = memoryAttendance.find(
        (a) =>
          (String(a.labour) === String(targetLabourId) || String(a.labourId) === String(targetLabourId)) &&
          new Date(a.date) >= start &&
          new Date(a.date) <= end
      );
    }

    if (attendance && attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message: "Labour is already checked in for today",
        data: attendance
      });
    }

    const now = new Date();
    const attendancePayload = {
      labour: targetLabourId,
      employeeId: targetLabourId,
      company: companyId || undefined,
      contractor: contractorId || undefined,
      project: projectId || undefined,
      date: now,
      checkIn: now,
      status: "Present",
      shift,
      dailyWage: Number(dailyWage) || 700,
      calculatedWage: Number(dailyWage) || 700,
      qrVerified: Boolean(qrVerified),
      gpsLocation: {
        latitude: Number(latitude) || 19.076,
        longitude: Number(longitude) || 72.8777,
        address: address || "Project Work Site"
      },
      remarks
    };

    let savedAttendance;
    if (process.env.MONGO_URI) {
      try {
        savedAttendance = await Attendance.create(attendancePayload);
      } catch (e) {
        savedAttendance = { ...attendancePayload, _id: `att-${Date.now()}` };
        memoryAttendance.push(savedAttendance);
      }
    } else {
      savedAttendance = { ...attendancePayload, _id: `att-${Date.now()}` };
      memoryAttendance.push(savedAttendance);
    }

    return res.status(200).json({
      success: true,
      message: "Check-in marked successfully! Have a safe workday.",
      data: savedAttendance
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CHECK OUT
// ==========================================
exports.checkOut = async (req, res, next) => {
  try {
    const { labourId, remarks = "" } = req.body;
    const targetLabourId = await resolveLabourId(labourId || (req.user && req.user.id));

    if (!targetLabourId) {
      return res.status(400).json({
        success: false,
        message: "labourId is required for check-out"
      });
    }

    const { start, end } = getDayRange();
    let attendance = null;

    if (process.env.MONGO_URI) {
      try {
        attendance = await Attendance.findOne({
          $or: [{ labour: targetLabourId }, { employeeId: targetLabourId }],
          date: { $gte: start, $lte: end }
        });
      } catch (e) {}
    }

    if (!attendance) {
      attendance = memoryAttendance.find(
        (a) =>
          (String(a.labour) === String(targetLabourId) || String(a.labourId) === String(targetLabourId)) &&
          new Date(a.date) >= start &&
          new Date(a.date) <= end
      );
    }

    if (!attendance || !attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message: "No check-in record found for today. Please check in first."
      });
    }

    const now = new Date();
    const checkInTime = new Date(attendance.checkIn);
    const diffMs = now - checkInTime;
    const workMinutes = Math.max(0, Math.round(diffMs / (1000 * 60)));
    const workHours = +(workMinutes / 60).toFixed(2);

    // Standard shift is 8 hours (480 mins). Overtime rate is 1.5x hourly wage
    const standardMinutes = 480;
    const overtimeMinutes = Math.max(0, workMinutes - standardMinutes);
    const baseDailyWage = attendance.dailyWage || 700;
    const hourlyRate = baseDailyWage / 8;
    const overtimePay = Math.round((overtimeMinutes / 60) * (hourlyRate * 1.5));
    const calculatedWage = baseDailyWage + overtimePay;

    if (process.env.MONGO_URI && attendance.save) {
      attendance.checkOut = now;
      attendance.workHours = workHours;
      attendance.overtimeMinutes = overtimeMinutes;
      attendance.calculatedWage = calculatedWage;
      if (remarks) attendance.remarks = remarks;
      await attendance.save();
    } else {
      attendance.checkOut = now;
      attendance.workHours = workHours;
      attendance.overtimeMinutes = overtimeMinutes;
      attendance.calculatedWage = calculatedWage;
      if (remarks) attendance.remarks = remarks;
    }

    return res.status(200).json({
      success: true,
      message: "Check-out completed successfully! Great work today.",
      data: attendance,
      summary: {
        workHours,
        overtimeMinutes,
        calculatedWage
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ATTENDANCE HISTORY
// ==========================================
exports.getAttendanceHistory = async (req, res, next) => {
  try {
    const rawLabourId = req.params.labourId || (req.user && req.user.id) || req.query.labourId;
    const labourId = await resolveLabourId(rawLabourId);
    const month = req.query.month ? Number(req.query.month) - 1 : new Date().getMonth();
    const year = Number(req.query.year) || new Date().getFullYear();

    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);

    let records = [];

    if (process.env.MONGO_URI) {
      try {
        records = await Attendance.find({
          $or: [{ labour: labourId }, { employeeId: labourId }],
          date: { $gte: startOfMonth, $lte: endOfMonth }
        })
          .sort({ date: -1 })
          .populate("project", "projectName siteName");
      } catch (e) {}
    }

    if (!records || records.length === 0) {
      records = memoryAttendance.filter(
        (a) =>
          (String(a.labour) === String(labourId) || String(a.labourId) === String(labourId)) &&
          new Date(a.date) >= startOfMonth &&
          new Date(a.date) <= endOfMonth
      );
    }

    return res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ATTENDANCE MONTHLY SUMMARY
// ==========================================
exports.getAttendanceSummary = async (req, res, next) => {
  try {
    const rawLabourId = req.params.labourId || (req.user && req.user.id) || req.query.labourId;
    const labourId = await resolveLabourId(rawLabourId);
    const month = req.query.month ? Number(req.query.month) - 1 : new Date().getMonth();
    const year = Number(req.query.year) || new Date().getFullYear();

    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);

    let records = [];
    if (process.env.MONGO_URI) {
      try {
        records = await Attendance.find({
          $or: [{ labour: labourId }, { employeeId: labourId }],
          date: { $gte: startOfMonth, $lte: endOfMonth }
        });
      } catch (e) {}
    }

    if (!records || records.length === 0) {
      records = memoryAttendance.filter(
        (a) =>
          (String(a.labour) === String(labourId) || String(a.labourId) === String(labourId)) &&
          new Date(a.date) >= startOfMonth &&
          new Date(a.date) <= endOfMonth
      );
    }

    const presentDays = records.filter((r) => r.status === "Present" || r.status === "Half-Day").length;
    const totalHours = records.reduce((sum, r) => sum + (r.workHours || 8), 0);
    const totalOvertimeMins = records.reduce((sum, r) => sum + (r.overtimeMinutes || 0), 0);
    const totalEarnings = records.reduce((sum, r) => sum + (r.calculatedWage || r.dailyWage || 700), 0);

    return res.status(200).json({
      success: true,
      summary: {
        month: month + 1,
        year,
        presentDays,
        workingDays: 26,
        absentDays: Math.max(0, 26 - presentDays),
        totalHours: +totalHours.toFixed(1),
        totalOvertimeHours: +(totalOvertimeMins / 60).toFixed(1),
        totalEarnings,
        averageDailyWage: presentDays > 0 ? Math.round(totalEarnings / presentDays) : 700
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ALL ATTENDANCE (For Contractor / Company)
// ==========================================
exports.getAllAttendance = async (req, res, next) => {
  try {
    const { date, projectId, contractorId } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const { start, end } = getDayRange(targetDate);

    const filter = {
      date: { $gte: start, $lte: end }
    };

    if (projectId) filter.project = projectId;
    if (contractorId) filter.contractor = contractorId;

    let records = [];
    if (process.env.MONGO_URI) {
      try {
        records = await Attendance.find(filter)
          .populate("labour", "fullName name labourId phone dailyWage skills")
          .populate("project", "projectName siteName")
          .populate("contractor", "contractorName companyName");
      } catch (e) {}
    }

    return res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CRUD HELPERS
// ==========================================
exports.getAttendanceById = async (req, res, next) => {
  try {
    let doc = null;
    if (process.env.MONGO_URI) {
      doc = await Attendance.findById(req.params.id)
        .populate("labour", "fullName name labourId phone")
        .populate("project", "projectName");
    }
    if (!doc) {
      doc = memoryAttendance.find((a) => a._id === req.params.id);
    }
    return res.status(200).json({ success: true, data: doc });
  } catch (error) {
    next(error);
  }
};

exports.createManualAttendance = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      date: req.body.date ? new Date(req.body.date) : new Date()
    };
    let saved;
    if (process.env.MONGO_URI) {
      saved = await Attendance.create(payload);
    } else {
      saved = { ...payload, _id: `att-man-${Date.now()}` };
      memoryAttendance.push(saved);
    }
    return res.status(201).json({ success: true, message: "Manual attendance saved", data: saved });
  } catch (error) {
    next(error);
  }
};

exports.updateAttendance = async (req, res, next) => {
  try {
    let updated;
    if (process.env.MONGO_URI) {
      updated = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    }
    return res.status(200).json({ success: true, message: "Attendance updated", data: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteAttendance = async (req, res, next) => {
  try {
    if (process.env.MONGO_URI) {
      await Attendance.findByIdAndDelete(req.params.id);
    }
    return res.status(200).json({ success: true, message: "Attendance deleted" });
  } catch (error) {
    next(error);
  }
};