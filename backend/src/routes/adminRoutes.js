const express = require("express");

const {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getAllDocuments,
  getComplianceReport,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

// All routes require admin authentication
router.use(protect, adminOnly);

router.get("/dashboard", getDashboardStats);

router.get("/users", getUsers);
router.patch("/users/:userId/status", updateUserStatus);

router.get("/documents", getAllDocuments);

router.get("/compliance-report", getComplianceReport);

module.exports = router;