const mongoose = require("mongoose");

const salarySchema = new mongoose.Schema(
    {
        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee"
        },

        month: String,

        year: Number,

        presentDays: Number,

        leaveDays: Number,

        workingDays: Number,

        grossSalary: Number,

        bonus: {
            type: Number,
            default: 0
        },

        deductions: {
            type: Number,
            default: 0
        },

        netSalary: Number,

        pendingPayment: {
            type: Number,
            default: 0
        },

        expectedPaymentDate: Date,

        paymentMethod: String,

        status: {
            type: String,
            default: "Processing"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Salary", salarySchema);