const express = require("express");

const {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getAllDocuments,
  getComplianceReport,
  getAnalytics,
  getActivityLogs,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

// All routes require admin authentication
router.use(protect, adminOnly);

// Dashboard
router.get("/dashboard", getDashboardStats);

// User Management
router.get("/users", getUsers);
router.patch("/users/:userId/status", updateUserStatus);

// Document Monitoring
router.get("/documents", getAllDocuments);

// Reports and Analytics
router.get("/compliance-report", getComplianceReport);
router.get("/analytics", getAnalytics);

// Activity Logs
router.get("/activities", getActivityLogs);

module.exports = router;