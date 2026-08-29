const mongoose = require("mongoose");
module.exports = mongoose.model("Invoice", new mongoose.Schema({ orderId: mongoose.Schema.Types.ObjectId, amount: Number, status: String }, { timestamps: true }));
