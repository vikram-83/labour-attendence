const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    labour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour"
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour"
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company"
    },
    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project"
    },
    date: {
      type: Date,
      default: Date.now,
      index: true
    },
    checkIn: {
      type: Date
    },
    checkOut: {
      type: Date
    },
    status: {
      type: String,
      enum: ["Present", "Absent", "Leave", "Half-Day", "Late"],
      default: "Present"
    },
    shift: {
      type: String,
      enum: ["Morning", "Evening", "Night", "General"],
      default: "General"
    },
    workHours: {
      type: Number,
      default: 0
    },
    overtimeMinutes: {
      type: Number,
      default: 0
    },
    dailyWage: {
      type: Number,
      default: 700
    },
    calculatedWage: {
      type: Number,
      default: 700
    },
    qrVerified: {
      type: Boolean,
      default: false
    },
    gpsLocation: {
      latitude: Number,
      longitude: Number,
      address: String
    },
    remarks: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Attendance || mongoose.model("Attendance", attendanceSchema);