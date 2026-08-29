const mongoose = require("mongoose");

const leaveRequestSchema = new mongoose.Schema(
    {
        labour: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Labour",
            required: true
        },

        contractor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Contractor",
            default: null
        },

        date: {
            type: Date,
            required: true
        },

        reason: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        contractorRemark: {
            type: String,
            default: ""
        },

        approvedAt: {
            type: Date,
            default: null
        },

        rejectedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("LeaveRequest", leaveRequestSchema);