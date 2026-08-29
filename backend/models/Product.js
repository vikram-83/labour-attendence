const mongoose = require("mongoose");
module.exports = mongoose.model("Product", new mongoose.Schema({ vendorId: mongoose.Schema.Types.ObjectId, name: String, price: Number, stock: Number }, { timestamps: true }));
