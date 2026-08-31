const mongoose = require("mongoose");

const sosSchema = new mongoose.Schema(
  {
    labour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour"
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour"
    },
    senderName: String,
    senderPhone: String,
    latitude: Number,
    longitude: Number,
    locationAddress: String,
    message: {
      type: String,
      default: "Emergency SOS Alert! Immediate assistance required."
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project"
    },
    supervisor: {
      type: String,
      default: "Site Safety Supervisor"
    },
    status: {
      type: String,
      enum: ["Sent", "Acknowledged", "Resolved"],
      default: "Sent"
    },
    resolutionNote: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.SOS || mongoose.model("SOS", sosSchema);