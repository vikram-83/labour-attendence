const mongoose = require("mongoose");

const labourSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    labourId: {
      type: String,
      unique: true,
      sparse: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true
    },

    address: String,

    aadhaarNumber: {
      type: String,
      trim: true
    },

    profilePhoto: String,

    skills: {
      type: [String],
      default: []
    },

    experience: {
      type: Number,
      default: 0
    },

    dailyWage: {
      type: Number,
      default: 0
    },

    bankName: String,
    accountNumber: String,
    ifscCode: String,

    emergencyName: String,
    emergencyPhone: String,

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company"
    },

    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },

    assignedProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project"
    },

    status: {
      type: String,
      enum: ["available", "working", "on_leave", "inactive"],
      default: "available"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.models.Labour || mongoose.model("Labour", labourSchema);