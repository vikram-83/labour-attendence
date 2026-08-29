const mongoose = require("mongoose");
module.exports = mongoose.model("Order", new mongoose.Schema({ vendorId: mongoose.Schema.Types.ObjectId, items: Array, status: String }, { timestamps: true }));
