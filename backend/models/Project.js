const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    projectId: {
      type: String,
      unique: true
    },

    projectName: {
      type: String,
      required: true
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company"
    },

    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },

    siteName: String,

    siteAddress: String,

    status: {
      type: String,
      enum: [
        "Planning",
        "Active",
        "Completed",
        "Cancelled"
      ],
      default: "Planning"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Project", projectSchema);