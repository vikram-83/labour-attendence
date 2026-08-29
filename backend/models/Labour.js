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
      required: true
    },

    employeeId: {
      type: String,
      unique: true
    },

    skill: String,

    dailyWage: {
      type: Number,
      default: 0
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company"
    },

    contractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contractor"
    },

    address: String,

    emergencyContact: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Labour", labourSchema);