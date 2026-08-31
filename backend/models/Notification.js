const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour"
    },
    role: {
      type: String,
      enum: ["all", "labour", "contractor", "company", "vendor"]
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ["Salary", "Project", "Safety", "Attendance", "Order", "General", "Emergency"],
      default: "General"
    },
    read: {
      type: Boolean,
      default: false
    },
    link: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);