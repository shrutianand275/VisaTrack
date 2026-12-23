const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      default: null,
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["expiry", "system", "travel"],
      default: "expiry",
    },

    daysBeforeExpiry: {
      type: Number,
      default: null,
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    // Email delivery tracking
    emailSent: {
      type: Boolean,
      default: false,
    },

    emailSentAt: {
      type: Date,
      default: null,
    },

    emailError: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent duplicate expiry notifications
notificationSchema.index(
  { document: 1, daysBeforeExpiry: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: "expiry",
      document: { $type: "objectId" },
      daysBeforeExpiry: { $type: "number" },
    },
  }
);

module.exports = mongoose.model("Notification", notificationSchema);