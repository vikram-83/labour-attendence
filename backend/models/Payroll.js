const mongoose = require("mongoose");
module.exports = mongoose.model("Payroll", new mongoose.Schema({ labourId: mongoose.Schema.Types.ObjectId, days: Number, amount: Number, status: String }, { timestamps: true }));
