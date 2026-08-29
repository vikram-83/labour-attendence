const mongoose = require("mongoose");
module.exports = mongoose.model("ProjectMember", new mongoose.Schema({ projectId: mongoose.Schema.Types.ObjectId, userId: mongoose.Schema.Types.ObjectId, role: String }, { timestamps: true }));
