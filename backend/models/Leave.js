const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee"
    },
    date: Date,
    status: {
      type: String,
      default: "Pending"
    },
    reason: String
  },
  { timestamps: true }
);

module.exports = mongoose.models.Leave || mongoose.model("Leave", leaveSchema);
