const express = require("express");
const { protect } = require("../middleware/auth");
const {
    getMeterReadings,
    createMeterReading,
    updateMeterReading,
    deleteMeterReading,
    exportReadingsPDF
} = require("../controllers/meterReadingController");

const router = express.Router();

// General protected routes
router.get("/readings/export-pdf", protect, exportReadingsPDF);
router.get("/readings", protect, getMeterReadings);
router.post("/readings", protect, createMeterReading);
router.put("/readings/:id", protect, updateMeterReading);
router.delete("/readings/:id", protect, deleteMeterReading);

module.exports = router;
