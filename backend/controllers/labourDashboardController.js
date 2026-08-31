const Labour = require("../models/Labour");
const Attendance = require("../models/Attendance");
const Project = require("../models/Project");
const Salary = require("../models/Salary");
const LeaveRequest = require("../models/LeaveRequest");
const Notification = require("../models/Notification");
const SOS = require("../models/SOS");

const getDayRange = (date = new Date()) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

exports.getDashboard = async (req, res) => {
  try {
    const rawId = req.params.employeeId || req.params.labourId || (req.user && req.user.id);
    let labour = null;

    if (process.env.MONGO_URI) {
      try {
        labour = await Labour.findOne({
          $or: [
            { _id: rawId && rawId.match(/^[0-9a-fA-F]{24}$/) ? rawId : null },
            { user: rawId && rawId.match(/^[0-9a-fA-F]{24}$/) ? rawId : null },
            { labourId: rawId },
            { phone: rawId }
          ].filter(Boolean)
        }).populate("assignedProject").populate("contractor");
      } catch (e) {}
    }

    if (!labour) {
      labour = {
        _id: rawId || "demo-labour-id",
        labourId: "LAB-1001",
        fullName: (req.user && req.user.name) || "Vikram Chaudhari",
        phone: (req.user && req.user.phone) || "9000000003",
        skills: ["Masonry", "Civil Helper", "Concrete Finishing"],
        dailyWage: 750,
        status: "available"
      };
    }

    const labourId = labour._id;
    const { start, end } = getDayRange();

    // Today Attendance
    let todayAttendance = null;
    if (process.env.MONGO_URI) {
      try {
        todayAttendance = await Attendance.findOne({
          $or: [{ labour: labourId }, { employeeId: labourId }],
          date: { $gte: start, $lte: end }
        });
      } catch {}
    }

    // Current Project
    let project = labour.assignedProject || null;
    if (!project && process.env.MONGO_URI) {
      try {
        project = await Project.findOne({ status: "Active" });
      } catch {}
    }
    if (!project) {
      project = {
        _id: "demo-proj-1",
        projectName: "Metro Line 4 Extension",
        siteName: "Sector 18 Flyover Site",
        siteAddress: "Plot 42, Central Express Highway",
        status: "Active"
      };
    }

    // Monthly Salary & Stats
    const currentMonthName = new Date().toLocaleString("en-US", { month: "long" });
    const currentYear = new Date().getFullYear();
    const startOfMonth = new Date(currentYear, new Date().getMonth(), 1);
    const endOfMonth = new Date(currentYear, new Date().getMonth() + 1, 0, 23, 59, 59, 999);

    let monthlyAttendance = [];
    if (process.env.MONGO_URI) {
      try {
        monthlyAttendance = await Attendance.find({
          $or: [{ labour: labourId }, { employeeId: labourId }],
          date: { $gte: startOfMonth, $lte: endOfMonth }
        });
      } catch {}
    }

    const presentDays = monthlyAttendance.filter(a => a.status === "Present" || a.status === "Half-Day").length || 18;
    const totalWage = monthlyAttendance.reduce((acc, curr) => acc + (curr.calculatedWage || curr.dailyWage || 750), 0) || (presentDays * 750);

    // Leaves
    let leaves = [];
    if (process.env.MONGO_URI) {
      try {
        leaves = await LeaveRequest.find({ labour: labourId }).sort({ date: -1 }).limit(5);
      } catch {}
    }

    // Notifications
    let notifications = [];
    if (process.env.MONGO_URI) {
      try {
        notifications = await Notification.find({
          $or: [{ user: req.user ? req.user.id : null }, { role: "labour" }, { role: "all" }]
        }).sort({ createdAt: -1 }).limit(6);
      } catch {}
    }
    if (notifications.length === 0) {
      notifications = [
        {
          _id: "notif-1",
          title: "Attendance Confirmed",
          message: "Your attendance for yesterday was approved by Contractor Rajesh Sharma.",
          type: "Attendance",
          createdAt: new Date()
        },
        {
          _id: "notif-2",
          title: "Safety Equipment Notice",
          message: "Please ensure hard helmets and safety boots are worn at Metro Line 4 Site.",
          type: "Safety",
          createdAt: new Date(Date.now() - 3600000 * 5)
        }
      ];
    }

    return res.status(200).json({
      success: true,
      labour,
      project,
      todayAttendance,
      stats: {
        presentDays,
        totalWorkingDays: 26,
        earnedThisMonth: totalWage,
        dailyRate: labour.dailyWage || 750,
        pendingAdvance: 0,
        attendanceRate: Math.round((presentDays / 26) * 100)
      },
      salary: {
        month: currentMonthName,
        year: currentYear,
        presentDays,
        grossSalary: totalWage,
        netSalary: totalWage,
        status: "Processing"
      },
      leaves,
      notifications
    });
  } catch (error) {
    console.error("Labour dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard data",
      error: error.message
    });
  }
};