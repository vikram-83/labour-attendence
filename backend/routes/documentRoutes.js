const express = require("express");

const router = express.Router();

const documentController =
  require("../controllers/documentController");

const {
  validateDocument
} = require("../validators/documentValidator");

const {
  validateObjectId
} = require("../middleware/documentValidation");


// Upload document
router.post(
  "/upload",
  validateDocument,
  documentController.uploadDocument
);


// Get employee documents
router.get(
  "/employee/:employeeId",
  validateObjectId,
  documentController.getEmployeeDocuments
);


// Get single document
router.get(
  "/:id",
  validateObjectId,
  documentController.getDocument
);


// Update document
router.put(
  "/:id",
  validateObjectId,
  documentController.updateDocument
);


// Delete document
router.delete(
  "/:id",
  validateObjectId,
  documentController.deleteDocument
);


// Verify document
router.patch(
  "/:id/verify",
  validateObjectId,
  documentController.verifyDocument
);


// Reject document
router.patch(
  "/:id/reject",
  validateObjectId,
  documentController.rejectDocument
);


module.exports = router;