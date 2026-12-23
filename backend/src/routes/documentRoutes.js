const express = require("express");
const router = express.Router();

const {
  getDocuments,
  createDocument,
  getDocumentById,
  updateDocument,
  deleteDocument,
  uploadDocumentFile,
  getDocumentFileUrl,
  removeDocumentFile,
} = require("../controllers/documentController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.use(protect);

router.get("/", getDocuments);
router.post("/", createDocument);

router.get("/:id", getDocumentById);
router.put("/:id", updateDocument);
router.delete("/:id", deleteDocument);

// Secure file management
router.post("/:id/upload", upload.single("document"), uploadDocumentFile);
router.get("/:id/file", getDocumentFileUrl);
router.delete("/:id/file", removeDocumentFile);

module.exports = router;