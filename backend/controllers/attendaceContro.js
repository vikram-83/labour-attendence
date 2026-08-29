const Attendance = require("../models/Attendance");
const Labour = require("../models/Labour");

const STANDARD_WORK_MINUTES =
    Number(process.env.STANDARD_WORK_MINUTES) || 480;

const OVERTIME_RATE =
    Number(process.env.OVERTIME_RATE) || 100;


// ================================
// DATE FUNCTIONS
// ================================

const startOfDay = (date = new Date()) => {

    const d = new Date(date);

    d.setHours(0, 0, 0, 0);

    return d;
};


const endOfDay = (date = new Date()) => {

    const d = new Date(date);

    d.setHours(23, 59, 59, 999);

    return d;
};


const startOfMonth = (date = new Date()) => {

    return new Date(
        date.getFullYear(),
        date.getMonth(),
        1
    );
};


const endOfMonth = (date = new Date()) => {

    return new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
    );
};


// ================================
// GET LABOUR
// ================================

const getLabour = async (req) => {

    const labourId =
        req.headers["x-labour-id"] ||
        req.query.labourId ||
        "LAB001";

    return await Labour.findOne({
        labourId
    });
};


// ================================
// GET ATTENDANCE
// ================================

exports.getMyAttendance = async (req, res) => {

    try {

        const labour = await getLabour(req);

        if (!labour) {

            return res.status(404).json({
                success: false,
                message: "Labour not found"
            });
        }


        const today = new Date();


        // Today's attendance

        let todayAttendance =
            await Attendance.findOne({

                labourId: labour._id,

                date: {
                    $gte: startOfDay(today),
                    $lte: endOfDay(today)
                }

            });


        if (!todayAttendance) {

            todayAttendance = {

                status: "Not Checked In",

                projectName: "No Project Assigned",

                siteLocation: "",

                checkIn: null,

                checkOut: null,

                checkInMethod: "--",

                checkOutMethod: "--",

                workingMinutes: 0,

                overtimeMinutes: 0,

                overtimeAmount: 0

            };

        }


        // Monthly history

        const history =
            await Attendance.find({

                labourId: labour._id,

                date: {
                    $gte: startOfMonth(today),
                    $lte: endOfMonth(today)
                }

            })
            .sort({
                date: -1
            })
            .lean();


        // Summary

        const presentDays =
            history.filter(
                item => item.status === "Present"
            ).length;


        const absentDays =
            history.filter(
                item => item.status === "Absent"
            ).length;


        const leaveDays =
            history.filter(
                item => item.status === "Leave"
            ).length;


        const totalWorkingDays =
            new Date(
                today.getFullYear(),
                today.getMonth() + 1,
                0
            ).getDate();


        const attendancePercentage =
            totalWorkingDays > 0
                ? Math.round(
                    (presentDays / totalWorkingDays) * 100
                )
                : 0;


        // Notifications

        const notifications = [];


        if (
            todayAttendance.checkIn &&
            !todayAttendance.checkOut
        ) {

            notifications.push({

                type: "Reminder",

                message:
                    "Don't forget to check out before leaving the site."

            });

        }


        if (todayAttendance.checkIn) {

            notifications.push({

                type: "Success",

                message:
                    "Attendance marked successfully."

            });

        }


        res.json({

            success: true,

            labour: {

                labourId: labour.labourId,

                fullName: labour.fullName,

                employeeCode: labour.employeeCode,

                role: labour.role

            },

            todayAttendance,

            attendanceSummary: {

                month:
                    today.toLocaleDateString(
                        "en-IN",
                        {
                            month: "long",
                            year: "numeric"
                        }
                    ),

                totalWorkingDays,

                presentDays,

                absentDays,

                leaveDays,

                attendancePercentage

            },

            attendanceHistory: history,

            notifications

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            success: false,

            message: "Unable to get attendance"

        });

    }

};


// ================================
// CHECK IN
// ================================

exports.checkIn = async (req, res) => {

    try {

        const labour = await getLabour(req);


        if (!labour) {

            return res.status(404).json({

                success: false,

                message: "Labour not found"

            });

        }


        const now = new Date();


        let attendance =
            await Attendance.findOne({

                labourId: labour._id,

                date: {
                    $gte: startOfDay(now),
                    $lte: endOfDay(now)
                }

            });


        // Already checked in

        if (
            attendance &&
            attendance.checkIn
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "You have already checked in today."

            });

        }


        // Create attendance

        if (!attendance) {

            attendance =
                new Attendance({

                    labourId:
                        labour._id,

                    labourCode:
                        labour.labourId,

                    date:
                        startOfDay(now),

                    status:
                        "Present"

                });

        }


        attendance.projectName =
            req.body.projectName ||
            "No Project";


        attendance.siteLocation =
            req.body.siteLocation ||
            "";


        attendance.checkIn =
            now;


        attendance.checkInMethod =
            req.body.method ||
            "App Manual";


        await attendance.save();


        res.status(201).json({

            success: true,

            message:
                "Check-in successful",

            data: attendance

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            success: false,

            message:
                "Check-in failed"

        });

    }

};


// ================================
// CHECK OUT
// ================================

exports.checkOut = async (req, res) => {

    try {

        const labour = await getLabour(req);


        if (!labour) {

            return res.status(404).json({

                success: false,

                message: "Labour not found"

            });

        }


        const now = new Date();


        const attendance =
            await Attendance.findOne({

                labourId: labour._id,

                date: {
                    $gte: startOfDay(now),
                    $lte: endOfDay(now)
                }

            });


        if (
            !attendance ||
            !attendance.checkIn
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please check in first."

            });

        }


        if (attendance.checkOut) {

            return res.status(400).json({

                success: false,

                message:
                    "You have already checked out."

            });

        }


        // Check-out time

        attendance.checkOut =
            now;


        attendance.checkOutMethod =
            req.body.method ||
            "App Manual";


        // Calculate working minutes

        attendance.workingMinutes =
            Math.max(

                0,

                Math.floor(

                    (
                        now -
                        attendance.checkIn
                    ) / 60000

                )

            );


        // Calculate overtime

        attendance.overtimeMinutes =
            Math.max(

                0,

                attendance.workingMinutes -
                STANDARD_WORK_MINUTES

            );


        // Calculate overtime payment

        attendance.overtimeAmount =
            Math.round(

                (
                    attendance.overtimeMinutes /
                    60
                ) *
                OVERTIME_RATE

            );


        await attendance.save();


        res.json({

            success: true,

            message:
                "Check-out successful",

            data: {

                attendanceId:
                    attendance._id,

                checkIn:
                    attendance.checkIn,

                checkOut:
                    attendance.checkOut,

                workingMinutes:
                    attendance.workingMinutes,

                overtimeMinutes:
                    attendance.overtimeMinutes,

                overtimeAmount:
                    attendance.overtimeAmount

            }

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({

            success: false,

            message:
                "Check-out failed"

        });

    }

};