const mongoose = require("mongoose");
module.exports = mongoose.model("Company", new mongoose.Schema({ name: String, email: String, phone: String }, { timestamps: true }));
