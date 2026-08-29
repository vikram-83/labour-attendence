const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const Project = require("../models/Project");
const Salary = require("../models/Salary");
const Leave = require("../models/Leave");
const Notification = require("../models/Notification");
const SOS = require("../models/SOS");


// =============================
// GET LABOUR DASHBOARD
// =============================

const getDashboard = async (req, res) => {
    try {

        const employeeId = req.params.employeeId;

        const employee = await Employee.findOne({
            employeeId: employeeId
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }


        // CURRENT PROJECT

        const project = await Project.findById(
            employee.projectId
        );


        // TODAY ATTENDANCE

        const start = new Date();
        start.setHours(0, 0, 0, 0);

        const end = new Date();
        end.setHours(23, 59, 59, 999);

        const attendance = await Attendance.findOne({
            employeeId: employee._id,
            date: {
                $gte: start,
                $lte: end
            }
        });


        // CURRENT MONTH SALARY

        const month = new Date().toLocaleString("en-US", {
            month: "long"
        });

        const year = new Date().getFullYear();

        const salary = await Salary.findOne({
            employeeId: employee._id,
            month,
            year
        });


        // UPCOMING LEAVE

        const leave = await Leave.findOne({
            employeeId: employee._id,
            status: "Pending",
            date: {
                $gte: new Date()
            }
        }).sort({
            date: 1
        });


        // NOTIFICATIONS

        const notifications = await Notification.find({
            employeeId: employee._id
        })
        .sort({
            createdAt: -1
        })
        .limit(10);


        res.json({

            success: true,

            employee,

            project,

            attendance,

            salary,

            leave,

            notifications

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Dashboard server error"
        });
    }
};


// =============================
// CHECK IN
// =============================

const checkIn = async (req, res) => {

    try {

        const { employeeId, qrVerified } = req.body;

        const employee = await Employee.findOne({
            employeeId
        });

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }


        const start = new Date();
        start.setHours(0, 0, 0, 0);

        const end = new Date();
        end.setHours(23, 59, 59, 999);


        let attendance = await Attendance.findOne({
            employeeId: employee._id,
            date: {
                $gte: start,
                $lte: end
            }
        });


        if (attendance && attendance.checkIn) {

            return res.status(400).json({
                message: "Already checked in"
            });
        }


        if (!attendance) {

            attendance = new Attendance({
                employeeId: employee._id,
                date: new Date()
            });

        }


        attendance.checkIn = new Date();

        attendance.status = "Present";

        attendance.qrVerified = qrVerified || false;

        await attendance.save();


        res.json({
            success: true,
            message: "Check-in successful",
            attendance
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// =============================
// CHECK OUT
// =============================

const checkOut = async (req, res) => {

    try {

        const { employeeId } = req.body;

        const employee = await Employee.findOne({
            employeeId
        });

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }


        const start = new Date();
        start.setHours(0, 0, 0, 0);

        const end = new Date();
        end.setHours(23, 59, 59, 999);


        const attendance = await Attendance.findOne({
            employeeId: employee._id,
            date: {
                $gte: start,
                $lte: end
            }
        });


        if (!attendance || !attendance.checkIn) {

            return res.status(400).json({
                message: "Please check-in first"
            });

        }


        attendance.checkOut = new Date();

        await attendance.save();


        res.json({
            success: true,
            message: "Check-out successful",
            attendance
        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// =============================
// SEND SOS
// =============================

const sendSOS = async (req, res) => {

    try {

        const {
            employeeId,
            latitude,
            longitude
        } = req.body;


        const employee = await Employee.findOne({
            employeeId
        });


        if (!employee) {

            return res.status(404).json({
                message: "Employee not found"
            });

        }


        const sos = await SOS.create({

            employeeId: employee._id,

            latitude,

            longitude,

            supervisor: "Mr. Sharma",

            message: "Emergency SOS Alert"

        });


        res.status(201).json({

            success: true,

            message: "Emergency alert sent",

            sos

        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


module.exports = {
    getDashboard,
    checkIn,
    checkOut,
    sendSOS
};