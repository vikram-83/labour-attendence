const mongoose = require("mongoose");

const supportTicketSchema = new mongoose.Schema(
    {
        ticketId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },

        workerId: {
            type: String,
            required: true,
            index: true
        },

        workerName: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Salary Not Received",
                "Attendance Discrepancy",
                "Overtime Wage Issue",
                "PF / ESI Inquiry",
                "Safety Gear Request",
                "Other Technical Issue"
            ]
        },

        subject: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        priority: {
            type: String,
            enum: [
                "Low",
                "Medium",
                "High",
                "Urgent"
            ],
            default: "Medium"
        },

        status: {
            type: String,
            enum: [
                "Open",
                "In Progress",
                "Resolved",
                "Closed"
            ],
            default: "Open"
        },

        adminReply: {
            type: String,
            default: ""
        },

        assignedTo: {
            type: String,
            default: ""
        },

        resolvedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "SupportTicket",
    supportTicketSchema
);