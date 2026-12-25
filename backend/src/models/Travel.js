const mongoose = require("mongoose");

const travelSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    destinationCountry: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    destinationCity: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    departureDate: {
      type: Date,
      required: true,
    },

    returnDate: {
      type: Date,
      required: true,
    },

    purpose: {
      type: String,
      enum: [
        "Tourism",
        "Business",
        "Education",
        "Family Visit",
        "Medical",
        "Work",
        "Other",
      ],
      default: "Tourism",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    status: {
      type: String,
      enum: ["Upcoming", "Ongoing", "Completed"],
      default: "Upcoming",
    },
  },
  { timestamps: true }
);

travelSchema.pre("validate", function () {
  if (
    this.departureDate &&
    this.returnDate &&
    this.returnDate < this.departureDate
  ) {
    this.invalidate(
      "returnDate",
      "Return date cannot be before departure date."
    );
  }
});

travelSchema.index({ user: 1, departureDate: -1 });

module.exports = mongoose.model("Travel", travelSchema);