const mongoose = require("mongoose");

const salarySchema = new mongoose.Schema(
  {
    labour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour"
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour"
    },
    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project"
    },
    month: {
      type: String,
      required: true
    },
    year: {
      type: Number,
      required: true
    },
    presentDays: {
      type: Number,
      default: 0
    },
    leaveDays: {
      type: Number,
      default: 0
    },
    workingDays: {
      type: Number,
      default: 26
    },
    dailyWage: {
      type: Number,
      default: 700
    },
    overtimePay: {
      type: Number,
      default: 0
    },
    bonus: {
      type: Number,
      default: 0
    },
    deductions: {
      type: Number,
      default: 0
    },
    grossSalary: {
      type: Number,
      default: 0
    },
    netSalary: {
      type: Number,
      default: 0
    },
    pendingPayment: {
      type: Number,
      default: 0
    },
    paidAmount: {
      type: Number,
      default: 0
    },
    paymentDate: Date,
    paymentMethod: {
      type: String,
      default: "Direct Bank Transfer"
    },
    status: {
      type: String,
      enum: ["Paid", "Pending", "Processing"],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Salary || mongoose.model("Salary", salarySchema);