const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    taskId: {
      type: String,
      unique: true,
      required: true
    },

    labour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour",
      required: true
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },

    title: {
      type: String,
      required: true
    },

    category: String,

    description: String,

    floor: String,

    block: String,

    location: String,

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },

    status: {
      type: String,
      enum: [
        "Assigned",
        "In Progress",
        "Completed",
        "Cancelled"
      ],
      default: "Assigned"
    },

    workDate: {
      type: Date,
      required: true
    },

    shift: String,

    startTime: String,

    endTime: String,

    expectedWorkingHours: Number,

    completion: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    completedWork: String,

    remainingWork: String,

    dailyWage: Number,

    contractorRemark: String,

    labourRemark: String,

    qualityInspectionStatus: {
      type: String,
      default: "Pending"
    },

    beforeWorkPhoto: String,

    afterWorkPhoto: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Task", taskSchema);