const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee"
        },

        title: String,

        message: String,

        type: {
            type: String,
            enum: ["Salary", "Project", "Safety", "General"]
        },

        createdAt: {
            type: Date,
            default: Date.now
        },

        read: {
            type: Boolean,
            default: false
        }
    }
);

module.exports = mongoose.model(
    "Notification",
    notificationSchema
);