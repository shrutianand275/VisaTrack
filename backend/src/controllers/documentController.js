const Document = require("../models/Document");

// @desc Get all documents belonging to logged-in user
// @route GET /api/documents
const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Add a new document
// @route POST /api/documents
const createDocument = async (req, res, next) => {
  try {
    const {
      documentName,
      documentType,
      country,
      documentNumber,
      issueDate,
      expiryDate,
      issuingAuthority,
      notes,
    } = req.body;

    if (!documentName || !documentType) {
      return res.status(400).json({
        success: false,
        message: "Document name and type are required",
      });
    }

    if (
      issueDate &&
      expiryDate &&
      new Date(expiryDate) < new Date(issueDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Expiry date cannot be before issue date",
      });
    }

    const document = await Document.create({
      user: req.user.id,
      documentName,
      documentType,
      country,
      documentNumber,
      issueDate: issueDate || null,
      expiryDate: expiryDate || null,
      issuingAuthority,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Document added successfully",
      document,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get one document
// @route GET /api/documents/:id
const getDocumentById = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    res.status(200).json({
      success: true,
      document,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    next(error);
  }
};

// @desc Update a document
// @route PUT /api/documents/:id
const updateDocument = async (req, res, next) => {
  try {
    const allowedFields = [
      "documentName",
      "documentType",
      "country",
      "documentNumber",
      "issueDate",
      "expiryDate",
      "issuingAuthority",
      "notes",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.issueDate &&
      updates.expiryDate &&
      new Date(updates.expiryDate) < new Date(updates.issueDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Expiry date cannot be before issue date",
      });
    }

    if (updates.issueDate === "") updates.issueDate = null;
    if (updates.expiryDate === "") updates.expiryDate = null;

    const document = await Document.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Document updated successfully",
      document,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    next(error);
  }
};

// @desc Delete a document
// @route DELETE /api/documents/:id
const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    next(error);
  }
};

module.exports = {
  getDocuments,
  createDocument,
  getDocumentById,
  updateDocument,
  deleteDocument,
};