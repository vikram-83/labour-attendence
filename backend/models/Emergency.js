const mongoose = require("mongoose");
module.exports = mongoose.model("Emergency", new mongoose.Schema({ labourId: mongoose.Schema.Types.ObjectId, location: String, status: String }, { timestamps: true }));
