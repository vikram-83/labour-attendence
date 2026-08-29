const validateObjectId = (req, res, next) => {
  const mongoose = require("mongoose");

  const id =
    req.params.id ||
    req.params.documentId ||
    req.body.employeeId;

  if (id && !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid ID"
    });
  }

  next();
};

module.exports = {
  validateObjectId
};