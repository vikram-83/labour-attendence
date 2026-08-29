const mongoose = require("mongoose");
module.exports = mongoose.model("Delivery", new mongoose.Schema({ orderId: mongoose.Schema.Types.ObjectId, deliveredAt: Date, status: String }, { timestamps: true }));
