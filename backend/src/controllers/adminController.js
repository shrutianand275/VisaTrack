const User = require("../models/User");
const Document = require("../models/Document");
const Travel = require("../models/Travel");

// Dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const next30Days = new Date();
    next30Days.setDate(now.getDate() + 30);

    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalDocuments,
      expiredDocuments,
      expiringDocuments,
      totalTrips,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "user", isActive: true }),
      User.countDocuments({ role: "user", isActive: false }),
      Document.countDocuments(),
      Document.countDocuments({
        expiryDate: { $lt: now, $ne: null },
      }),
      Document.countDocuments({
        expiryDate: { $gte: now, $lte: next30Days },
      }),
      Travel.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalDocuments,
        expiredDocuments,
        expiringDocuments,
        totalTrips,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard statistics",
    });
  }
};

// Get all users with search and pagination
const getUsers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const search = (req.query.search || "").trim();

    const filter = { role: "user" };

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (req.query.status === "active") {
      filter.isActive = true;
    } else if (req.query.status === "inactive") {
      filter.isActive = false;
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("fullName email phone role isActive createdAt profileImage")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

// Activate or deactivate a user
const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const user = await User.findOne({
      _id: userId,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${isActive ? "activated" : "deactivated"} successfully`,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update user status",
    });
  }
};

// Get documents across all users
const getAllDocuments = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const filter = {};

    if (req.query.type) {
      filter.documentType = req.query.type;
    }

    const now = new Date();
    const next30Days = new Date();
    next30Days.setDate(now.getDate() + 30);

    if (req.query.status === "expired") {
      filter.expiryDate = { $lt: now, $ne: null };
    } else if (req.query.status === "expiring") {
      filter.expiryDate = { $gte: now, $lte: next30Days };
    } else if (req.query.status === "valid") {
      filter.$or = [
        { expiryDate: null },
        { expiryDate: { $gt: next30Days } },
      ];
    }

    const [documents, total] = await Promise.all([
      Document.find(filter)
        .select(
          "documentName documentType country issueDate expiryDate createdAt user"
        )
        .populate("user", "fullName email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Document.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      documents,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch documents",
    });
  }
};

// Compliance report
const getComplianceReport = async (req, res) => {
  try {
    const now = new Date();
    const next30Days = new Date();
    next30Days.setDate(now.getDate() + 30);

    const [byType, expired, expiring, valid] = await Promise.all([
      Document.aggregate([
        {
          $group: {
            _id: "$documentType",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      Document.countDocuments({
        expiryDate: { $lt: now, $ne: null },
      }),

      Document.countDocuments({
        expiryDate: { $gte: now, $lte: next30Days },
      }),

      Document.countDocuments({
        $or: [
          { expiryDate: null },
          { expiryDate: { $gt: next30Days } },
        ],
      }),
    ]);

    res.status(200).json({
      success: true,
      report: {
        expired,
        expiring,
        valid,
        byType,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to generate compliance report",
    });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getAllDocuments,
  getComplianceReport,
};