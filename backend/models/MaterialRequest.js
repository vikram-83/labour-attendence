const mongoose = require("mongoose");
module.exports = mongoose.model("MaterialRequest", new mongoose.Schema({ projectId: mongoose.Schema.Types.ObjectId, productId: mongoose.Schema.Types.ObjectId, quantity: Number, status: String }, { timestamps: true }));
