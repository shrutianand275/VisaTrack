const express = require("express");
const router = express.Router();

const {
  getTravels,
  createTravel,
  updateTravel,
  deleteTravel,
} = require("../controllers/travelController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getTravels);
router.post("/", createTravel);
router.put("/:id", updateTravel);
router.delete("/:id", deleteTravel);

module.exports = router;