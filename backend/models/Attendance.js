const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
    {
        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            required: true
        },

        date: {
            type: Date,
            default: Date.now
        },

        checkIn: Date,

        checkOut: Date,

        status: {
            type: String,
            enum: ["Present", "Absent", "Leave"],
            default: "Present"
        },

        qrVerified: {
            type: Boolean,
            default: false
        },

        overtimeMinutes: {
            type: Number,
            default: 0
        },

        dailyWage: {
            type: Number,
            default: 700
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Attendance", attendanceSchema);