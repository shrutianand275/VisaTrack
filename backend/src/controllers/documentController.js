const Document = require("../models/Document");

const {
  uploadToCloudinary,
  deleteFromCloudinary,
  generatePrivateUrl,
} = require("../services/cloudinaryService");

// GET ALL DOCUMENTS
const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({
      user: req.user.id,
    })
      .select("+cloudinaryPublicId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE DOCUMENT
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
        message: "Document name and type are required.",
      });
    }

    if (
      issueDate &&
      expiryDate &&
      new Date(expiryDate) < new Date(issueDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Expiry date cannot be before issue date.",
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
      message: "Document added successfully.",
      document,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE DOCUMENT
const getDocumentById = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).select("+cloudinaryPublicId");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    res.status(200).json({
      success: true,
      document,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE DOCUMENT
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
        message: "Expiry date cannot be before issue date.",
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
        message: "Document not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Document updated successfully.",
      document,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE DOCUMENT AND ITS CLOUDINARY FILE
const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).select("+cloudinaryPublicId");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    if (document.cloudinaryPublicId) {
      await deleteFromCloudinary(
        document.cloudinaryPublicId,
        document.cloudinaryResourceType
      );
    }

    await document.deleteOne();

    res.status(200).json({
      success: true,
      message: "Document and associated file deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// UPLOAD DOCUMENT FILE
const uploadDocumentFile = async (req, res, next) => {
  let uploadedFile;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file.",
      });
    }

    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).select("+cloudinaryPublicId");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    uploadedFile = await uploadToCloudinary(
      req.file,
      req.user.id
    );

    // Save new file reference first.
    const oldPublicId = document.cloudinaryPublicId;
    const oldResourceType = document.cloudinaryResourceType;

    document.fileUrl = uploadedFile.secureUrl;
    document.cloudinaryPublicId = uploadedFile.publicId;
    document.cloudinaryResourceType = uploadedFile.resourceType;
    document.originalFilename = uploadedFile.originalFilename;
    document.fileSize = uploadedFile.size;

    await document.save();

    // Delete old file only after database save succeeds.
    if (oldPublicId) {
      try {
        await deleteFromCloudinary(
          oldPublicId,
          oldResourceType
        );
      } catch (cleanupError) {
        console.error("Old Cloudinary file cleanup failed:", cleanupError.message);
      }
    }

    res.status(200).json({
      success: true,
      message: "Document uploaded successfully.",
      document,
    });
  } catch (error) {
    if (uploadedFile?.publicId) {
      try {
        await deleteFromCloudinary(
          uploadedFile.publicId,
          uploadedFile.resourceType
        );
      } catch (cleanupError) {
        console.error("Upload cleanup failed:", cleanupError.message);
      }
    }

    next(error);
  }
};

// GENERATE PRIVATE DOWNLOAD URL
const getDocumentFileUrl = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).select("+cloudinaryPublicId");

    if (!document || !document.cloudinaryPublicId) {
      return res.status(404).json({
        success: false,
        message: "Uploaded file not found.",
      });
    }

    const downloadUrl = generatePrivateUrl(
      document.cloudinaryPublicId,
      document.cloudinaryResourceType
    );

    res.status(200).json({
      success: true,
      downloadUrl,
    });
  } catch (error) {
    next(error);
  }
};

// REMOVE UPLOADED FILE
const removeDocumentFile = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).select("+cloudinaryPublicId");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    if (!document.cloudinaryPublicId) {
      return res.status(404).json({
        success: false,
        message: "No uploaded file found.",
      });
    }

    await deleteFromCloudinary(
      document.cloudinaryPublicId,
      document.cloudinaryResourceType
    );

    document.fileUrl = "";
    document.cloudinaryPublicId = "";
    document.cloudinaryResourceType = "image";
    document.originalFilename = null;
    document.fileSize = null;

    await document.save();

    res.status(200).json({
      success: true,
      message: "Uploaded file removed successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDocuments,
  createDocument,
  getDocumentById,
  updateDocument,
  deleteDocument,
  uploadDocumentFile,
  getDocumentFileUrl,
  removeDocumentFile,
};