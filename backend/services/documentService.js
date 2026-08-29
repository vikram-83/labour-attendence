const Document = require("../models/Document");

const uploadDocument = async (data) => {
  const document = await Document.create(data);
  return document;
};

const getEmployeeDocuments = async (employeeId) => {
  return await Document.find({ employeeId })
    .sort({ createdAt: -1 });
};

const getDocumentById = async (documentId) => {
  return await Document.findById(documentId);
};

const updateDocument = async (documentId, data) => {
  return await Document.findByIdAndUpdate(
    documentId,
    data,
    {
      new: true,
      runValidators: true
    }
  );
};

const deleteDocument = async (documentId) => {
  return await Document.findByIdAndDelete(documentId);
};

const verifyDocument = async (documentId) => {
  return await Document.findByIdAndUpdate(
    documentId,
    {
      status: "Verified",
      verifiedAt: new Date(),
      rejectionReason: null
    },
    {
      new: true
    }
  );
};

const rejectDocument = async (documentId, reason) => {
  return await Document.findByIdAndUpdate(
    documentId,
    {
      status: "Rejected",
      rejectionReason: reason
    },
    {
      new: true
    }
  );
};

module.exports = {
  uploadDocument,
  getEmployeeDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  verifyDocument,
  rejectDocument
};