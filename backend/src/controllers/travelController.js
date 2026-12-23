const Travel = require("../models/Travel");

const allowedFields = [
  "destinationCountry",
  "destinationCity",
  "departureDate",
  "returnDate",
  "purpose",
  "notes",
  "status",
];

// Get logged-in user's trips
const getTravels = async (req, res) => {
  try {
    const travels = await Travel.find({
      user: req.user.id,
    }).sort({ departureDate: -1 });

    res.status(200).json({
      success: true,
      count: travels.length,
      travels,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch travel records.",
    });
  }
};

// Add new trip
const createTravel = async (req, res) => {
  try {
    const {
      destinationCountry,
      destinationCity,
      departureDate,
      returnDate,
      purpose,
      notes,
      status,
    } = req.body;

    if (!destinationCountry || !departureDate || !returnDate) {
      return res.status(400).json({
        success: false,
        message: "Country, departure date and return date are required.",
      });
    }

    const departure = new Date(departureDate);
    const returning = new Date(returnDate);

    if (
      Number.isNaN(departure.getTime()) ||
      Number.isNaN(returning.getTime()) ||
      returning < departure
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid travel dates.",
      });
    }

    const travel = await Travel.create({
      user: req.user.id,
      destinationCountry,
      destinationCity,
      departureDate: departure,
      returnDate: returning,
      purpose,
      notes,
      status,
    });

    res.status(201).json({
      success: true,
      message: "Travel record added successfully.",
      travel,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Unable to add travel record.",
    });
  }
};

// Update trip
const updateTravel = async (req, res) => {
  try {
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const travel = await Travel.findOneAndUpdate(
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

    if (!travel) {
      return res.status(404).json({
        success: false,
        message: "Travel record not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Travel record updated successfully.",
      travel,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Unable to update travel record.",
    });
  }
};

// Delete trip
const deleteTravel = async (req, res) => {
  try {
    const travel = await Travel.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!travel) {
      return res.status(404).json({
        success: false,
        message: "Travel record not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Travel record deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete travel record.",
    });
  }
};

module.exports = {
  getTravels,
  createTravel,
  updateTravel,
  deleteTravel,
};