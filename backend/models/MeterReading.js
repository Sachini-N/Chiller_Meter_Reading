const mongoose = require("mongoose");

const MeterReadingSchema = new mongoose.Schema(
    {
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: [true, "Company reference is required"]
        },
        reading: {
            type: Number,
            required: [true, "Meter reading value is required"]
        },
        recordedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User reference is required"]
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("MeterReading", MeterReadingSchema);
