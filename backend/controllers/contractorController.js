const Contractor = require("../models/Contractor");
const Labour = require("../models/Labour");
const Project = require("../models/Project");
const Attendance = require("../models/Attendance");
const MaterialRequest = require("../models/MaterialRequest");

// In-memory fallbacks
const memoryContractors = global.__labourContractors || (global.__labourContractors = []);
const memoryLabours = global.__labourLabours || (global.__labourLabours = []);
const memoryProjects = global.__labourProjects || (global.__labourProjects = []);

exports.getDashboard = async (req, res) => {
  try {
    let contractor = null;
    if (process.env.MONGO_URI && req.user) {
      try {
        contractor = await Contractor.findOne({
          $or: [{ user: req.user.id }, { email: req.user.email }, { mobile: req.user.phone }]
        });
      } catch {}
    }

    let labours = [];
    let projects = [];
    let materialRequests = [];
    let todayAttendance = [];

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    if (process.env.MONGO_URI) {
      try {
        projects = await Project.find({}).limit(10);
        labours = await Labour.find({}).limit(50);
        materialRequests = await MaterialRequest.find({}).sort({ createdAt: -1 }).limit(10).populate("vendor");
        todayAttendance = await Attendance.find({ date: { $gte: start, $lte: end } }).populate("labour");
      } catch {}
    }

    if (projects.length === 0) {
      projects = [
        { _id: "p1", projectName: "City Mall Construction", siteName: "Sector 29 Site", status: "Active" },
        { _id: "p2", projectName: "Metro Station Extension", siteName: "North Gate", status: "Active" },
        { _id: "p3", projectName: "Highway Overbridge", siteName: "NH-48 Point 12", status: "Planning" }
      ];
    }

    if (labours.length === 0) {
      labours = [
        { _id: "l1", fullName: "Vikram Chaudhari", skills: ["Mason", "Plaster"], dailyWage: 800, status: "working", phone: "9000000003" },
        { _id: "l2", fullName: "Ramesh Kumar", skills: ["Carpenter", "Formwork"], dailyWage: 750, status: "working", phone: "9876543211" },
        { _id: "l3", fullName: "Amit Patel", skills: ["Electrician"], dailyWage: 900, status: "available", phone: "9876543212" },
        { _id: "l4", fullName: "Suresh Yadav", skills: ["Helper", "Laborer"], dailyWage: 650, status: "working", phone: "9876543213" },
        { _id: "l5", fullName: "Manoj Singh", skills: ["Welder", "Steel Worker"], dailyWage: 850, status: "working", phone: "9876543214" }
      ];
    }

    const totalWorkers = labours.length;
    const presentToday = todayAttendance.length > 0 ? todayAttendance.length : Math.max(1, Math.round(totalWorkers * 0.8));
    const totalWageToday = presentToday * 750;

    return res.status(200).json({
      success: true,
      contractor: contractor || {
        contractorName: (req.user && req.user.name) || "Rajesh Sharma",
        companyName: "Sharma Construction & Infra Ltd",
        email: (req.user && req.user.email) || "contractor@demo.com",
        mobile: (req.user && req.user.phone) || "9000000002",
        activeWorkersCount: totalWorkers
      },
      stats: {
        totalWorkers,
        presentToday,
        absentToday: Math.max(0, totalWorkers - presentToday),
        activeProjects: projects.filter(p => p.status === "Active").length,
        totalWageToday,
        pendingMaterialRequests: materialRequests.filter(m => m.status === "pending").length
      },
      projects,
      labours,
      materialRequests,
      todayAttendance
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Contractor dashboard error", error: error.message });
  }
};

exports.getLabours = async (req, res) => {
  try {
    let labours = [];
    if (process.env.MONGO_URI) {
      labours = await Labour.find({}).populate("assignedProject");
    }
    if (labours.length === 0) {
      labours = memoryLabours;
    }
    return res.status(200).json({ success: true, count: labours.length, data: labours });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.addLabour = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      labourId: req.body.labourId || `LAB-${Math.floor(1000 + Math.random() * 9000)}`
    };
    let saved;
    if (process.env.MONGO_URI) {
      saved = await Labour.create(payload);
    } else {
      saved = { ...payload, _id: `lab-${Date.now()}` };
      memoryLabours.push(saved);
    }
    return res.status(201).json({ success: true, message: "Labour added successfully", data: saved });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getProjects = async (req, res) => {
  try {
    let projects = [];
    if (process.env.MONGO_URI) {
      projects = await Project.find({});
    }
    if (projects.length === 0) projects = memoryProjects;
    return res.status(200).json({ success: true, data: projects });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      projectId: req.body.projectId || `PRJ-${Math.floor(100 + Math.random() * 900)}`
    };
    let saved;
    if (process.env.MONGO_URI) {
      saved = await Project.create(payload);
    } else {
      saved = { ...payload, _id: `prj-${Date.now()}` };
      memoryProjects.push(saved);
    }
    return res.status(201).json({ success: true, message: "Project created", data: saved });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
