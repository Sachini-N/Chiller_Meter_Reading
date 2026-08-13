const MeterReading = require("../models/MeterReading");
const Company = require("../models/Company");

// @desc    Get all meter readings
// @route   GET /api/readings
// @access  Private
const getMeterReadings = async (req, res) => {
    try {
        const readings = await MeterReading.find({})
            .populate("company", "name")
            .populate("recordedBy", "username")
            .sort({ createdAt: -1 });
        res.json(readings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new meter reading
// @route   POST /api/readings
// @access  Private
const createMeterReading = async (req, res) => {
    if (req.user.role === "admin") {
        return res.status(403).json({ message: "Administrators cannot submit meter readings" });
    }

    const { companyId, reading } = req.body;

    if (!companyId) {
        return res.status(400).json({ message: "Company selection is required" });
    }

    if (reading === undefined || reading === null || isNaN(reading)) {
        return res.status(400).json({ message: "A valid numeric reading is required" });
    }

    try {
        // Verify company exists
        const companyExists = await Company.findById(companyId);
        if (!companyExists) {
            return res.status(404).json({ message: "Selected company not found" });
        }

        const newReading = await MeterReading.create({
            company: companyId,
            reading: Number(reading),
            recordedBy: req.user._id
        });

        // Populate details before sending response
        const populatedReading = await MeterReading.findById(newReading._id)
            .populate("company", "name")
            .populate("recordedBy", "username");

        res.status(201).json(populatedReading);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMeterReadings,
    createMeterReading
};
