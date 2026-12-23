const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    documentName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    documentType: {
      type: String,
      required: true,
      enum: [
        "Passport",
        "Visa",
        "Travel Insurance",
        "Vaccination Certificate",
        "Flight Ticket",
        "Other",
      ],
    },

    country: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    documentNumber: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    issueDate: {
      type: Date,
      default: null,
    },

    expiryDate: {
      type: Date,
      default: null,
    },

    issuingAuthority: {
      type: String,
      trim: true,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    // Cloudinary file information
    fileUrl: {
      type: String,
      default: "",
    },

    cloudinaryPublicId: {
      type: String,
      default: "",
      select: false,
    },

    cloudinaryResourceType: {
      type: String,
      enum: ["image", "raw", "video"],
      default: "image",
    },

    originalFilename: {
      type: String,
      default: null,
    },

    fileSize: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

documentSchema.index({ user: 1, expiryDate: 1 });

module.exports = mongoose.model("Document", documentSchema);