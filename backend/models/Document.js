const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
      index: true
    },

    documentType: {
      type: String,
      enum: [
        "Aadhaar",
        "PAN",
        "Bank Passbook",
        "Joining Letter",
        "Experience Certificate",
        "Salary Slip",
        "Other"
      ],
      required: true
    },

    documentName: {
      type: String,
      required: true,
      trim: true
    },

    fileUrl: {
      type: String,
      required: true
    },

    fileName: {
      type: String,
      required: true
    },

    fileType: {
      type: String,
      required: true
    },

    fileSize: {
      type: Number,
      required: true
    },

    status: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending"
    },

    uploadedAt: {
      type: Date,
      default: Date.now
    },

    verifiedAt: {
      type: Date
    },

    rejectionReason: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Document", documentSchema);