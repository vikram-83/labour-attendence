const mongoose = require("mongoose");

const sosSchema = new mongoose.Schema(
    {
        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee"
        },

        latitude: Number,

        longitude: Number,

        message: {
            type: String,
            default: "Emergency SOS"
        },

        supervisor: {
            type: String,
            default: "Mr. Sharma"
        },

        status: {
            type: String,
            enum: ["Sent", "Resolved"],
            default: "Sent"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("SOS", sosSchema);