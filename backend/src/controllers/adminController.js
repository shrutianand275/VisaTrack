const User = require("../models/User");
const Document = require("../models/Document");
const Travel = require("../models/Travel");
const ActivityLog = require("../models/ActivityLog");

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

    if (user.isActive === isActive) {
      return res.status(400).json({
        success: false,
        message: `User is already ${isActive ? "active" : "inactive"}`,
      });
    }

    user.isActive = isActive;
    await user.save();

    await ActivityLog.create({
      admin: req.user.id,
      action: isActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
      targetUser: user._id,
      description: `${user.fullName} was ${isActive ? "activated" : "deactivated"}`,
    });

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
    console.error("Update user status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update user status",
    });
  }
};

// Compliance report
const getComplianceReport = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const next30Days = new Date(today);
    next30Days.setDate(next30Days.getDate() + 30);

    const [expired, expiring, valid, byType] = await Promise.all([
      Document.countDocuments({
        expiryDate: { $lt: today },
      }),

      Document.countDocuments({
        expiryDate: {
          $gte: today,
          $lte: next30Days,
        },
      }),

      Document.countDocuments({
        $or: [
          { expiryDate: { $gt: next30Days } },
          { expiryDate: null },
          { expiryDate: { $exists: false } },
        ],
      }),

      Document.aggregate([
        {
          $group: {
            _id: "$documentType",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      report: {
        expired,
        expiring,
        valid,
        byType,
      },
    });
  } catch (error) {
    console.error("Compliance report error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate compliance report.",
    });
  }
};

// Get documents with restricted information for admin
const getAllDocuments = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const { status, type } = req.query;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const next30Days = new Date(today);
    next30Days.setDate(next30Days.getDate() + 30);

    const filter = {};

    if (type) {
      filter.documentType = type;
    }

    if (status === "expired") {
      filter.expiryDate = { $lt: today };
    } else if (status === "expiring") {
      filter.expiryDate = {
        $gte: today,
        $lte: next30Days,
      };
    } else if (status === "valid") {
      filter.$or = [
        { expiryDate: { $gt: next30Days } },
        { expiryDate: null },
        { expiryDate: { $exists: false } },
      ];
    }

    const [documents, total] = await Promise.all([
      Document.find(filter)
        .select("documentName documentType country expiryDate user")
        .populate("user", "fullName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Document.countDocuments(filter),
    ]);

    const safeDocuments = documents.map((doc) => {
      let documentStatus = "Valid";

      if (doc.expiryDate) {
        const expiry = new Date(doc.expiryDate);
        expiry.setHours(0, 0, 0, 0);

        if (expiry < today) {
          documentStatus = "Expired";
        } else if (expiry <= next30Days) {
          documentStatus = "Expiring Soon";
        }
      }

      return {
        _id: doc._id,
        documentName: doc.documentName,
        documentType: doc.documentType,
        country: doc.country,
        expiryDate: doc.expiryDate,
        status: documentStatus,
        owner: doc.user
          ? {
              fullName: doc.user.fullName,
              email: doc.user.email,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      documents: safeDocuments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin document monitoring error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch document records.",
    });
  }
};

// Admin Analytics
const getAnalytics = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const userGrowth = await User.aggregate([
      {
        $match: {
          role: "user",
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const documentTypes = await Document.aggregate([
      {
        $group: {
          _id: "$documentType",
          count: { $sum: 1 },
        },
      },
    ]);

    const documentExpiry = await Document.aggregate([
      {
        $match: {
          expiryDate: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$expiryDate" },
            year: { $year: "$expiryDate" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        userGrowth,
        documentTypes,
        documentExpiry,
      },
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
    });
  }
};

// Get admin activity logs
const getActivityLogs = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 10, 1),
      50
    );

    const [activities, total] = await Promise.all([
      ActivityLog.find()
        .populate("admin", "fullName email")
        .populate("targetUser", "fullName email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      ActivityLog.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      activities,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Activity logs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch activity logs",
    });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getActivityLogs,
  getAllDocuments,
  getComplianceReport,
  getAnalytics,
};