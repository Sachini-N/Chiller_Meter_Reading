const express = require("express");
const { protect } = require("../middleware/auth");
const {
    getMeterReadings,
    createMeterReading
} = require("../controllers/meterReadingController");

const router = express.Router();

// General protected routes
router.get("/readings", protect, getMeterReadings);
router.post("/readings", protect, createMeterReading);

module.exports = router;
