const validateDocument = (req, res, next) => {
  const { employeeId, documentType, documentName } = req.body;
  if (!employeeId || !documentType || !documentName) {
    return res.status(400).json({
      success: false,
      message: "employeeId, documentType, and documentName are required",
    });
  }
  next();
};

module.exports = { validateDocument };
