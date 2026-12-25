const mongoose = require("mongoose");
const Travel = require("../models/Travel");

const allowedFields = [
  "destinationCountry",
  "destinationCity",
  "departureDate",
  "returnDate",
  "purpose",
  "notes",
];

// Get YYYY-MM-DD using India's timezone
const getTodayInIndia = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return parts;
};

// Convert Date to date-only string
const getDateString = (date) => {
  return new Date(date).toISOString().slice(0, 10);
};

// Calculate trip status automatically
const getTripStatus = (travel) => {
  const today = getTodayInIndia();

  const departure = getDateString(travel.departureDate);
  const returning = getDateString(travel.returnDate);

  if (today < departure) return "Upcoming";
  if (today > returning) return "Completed";

  return "Ongoing";
};

// Attach calculated status to response
const formatTravel = (travel) => {
  const item = travel.toObject ? travel.toObject() : { ...travel };

  item.status = getTripStatus(item);

  return item;
};

// Validate dates
const validateTravelDates = (departureDate, returnDate) => {
  const departure = new Date(departureDate);
  const returning = new Date(returnDate);

  if (
    !departureDate ||
    !returnDate ||
    Number.isNaN(departure.getTime()) ||
    Number.isNaN(returning.getTime())
  ) {
    return false;
  }

  return returning >= departure;
};

// Get logged-in user's trips
const getTravels = async (req, res) => {
  try {
    const travels = await Travel.find({
      user: req.user.id,
    }).sort({ departureDate: -1 });

    const formattedTravels = travels.map(formatTravel);

    res.status(200).json({
      success: true,
      count: formattedTravels.length,
      travels: formattedTravels,
    });
  } catch (error) {
    console.error("Get travels error:", error);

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
    } = req.body;

    if (!destinationCountry?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Destination country is required.",
      });
    }

    if (!validateTravelDates(departureDate, returnDate)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid travel dates. Return date cannot be before departure date.",
      });
    }

    const travel = await Travel.create({
      user: req.user.id,
      destinationCountry,
      destinationCity,
      departureDate,
      returnDate,
      purpose,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Travel record added successfully.",
      travel: formatTravel(travel),
    });
  } catch (error) {
    console.error("Create travel error:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Unable to add travel record.",
    });
  }
};

// Update trip
const updateTravel = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel record ID.",
      });
    }

    const travel = await Travel.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!travel) {
      return res.status(404).json({
        success: false,
        message: "Travel record not found.",
      });
    }

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const finalDeparture =
      updates.departureDate ?? travel.departureDate;

    const finalReturn =
      updates.returnDate ?? travel.returnDate;

    if (!validateTravelDates(finalDeparture, finalReturn)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid travel dates. Return date cannot be before departure date.",
      });
    }

    Object.assign(travel, updates);

    await travel.save();

    res.status(200).json({
      success: true,
      message: "Travel record updated successfully.",
      travel: formatTravel(travel),
    });
  } catch (error) {
    console.error("Update travel error:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Unable to update travel record.",
    });
  }
};

// Delete trip
const deleteTravel = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid travel record ID.",
      });
    }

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
    console.error("Delete travel error:", error);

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