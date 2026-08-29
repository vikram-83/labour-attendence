const mongoose = require("mongoose");
module.exports = mongoose.model("Contractor", new mongoose.Schema({ name: String, email: String, phone: String }, { timestamps: true }));
