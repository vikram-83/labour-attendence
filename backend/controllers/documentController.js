const documentService = require("../services/documentService");


// Upload Document
const uploadDocument = async (req, res) => {
  try {
    const {
      employeeId,
      documentType,
      documentName
    } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Document file is required"
      });
    }

    const documentData = {
      employeeId,
      documentType,
      documentName,

      fileUrl: req.file.path,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,

      status: "Pending"
    };

    const document =
      await documentService.uploadDocument(documentData);

    res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      data: document
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to upload document",
      error: error.message
    });
  }
};


// Get Employee Documents
const getEmployeeDocuments = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const documents =
      await documentService.getEmployeeDocuments(employeeId);

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch documents",
      error: error.message
    });
  }
};


// Get Single Document
const getDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const document =
      await documentService.getDocumentById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.status(200).json({
      success: true,
      data: document
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch document",
      error: error.message
    });
  }
};


// Update Document
const updateDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const document =
      await documentService.updateDocument(
        id,
        req.body
      );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Document updated successfully",
      data: document
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update document",
      error: error.message
    });
  }
};


// Delete Document
const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const document =
      await documentService.deleteDocument(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Document deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete document",
      error: error.message
    });
  }
};


// Verify Document
const verifyDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const document =
      await documentService.verifyDocument(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Document verified successfully",
      data: document
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to verify document",
      error: error.message
    });
  }
};


// Reject Document
const rejectDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required"
      });
    }

    const document =
      await documentService.rejectDocument(
        id,
        reason
      );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Document rejected",
      data: document
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to reject document",
      error: error.message
    });
  }
};


module.exports = {
  uploadDocument,
  getEmployeeDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
  verifyDocument,
  rejectDocument
};