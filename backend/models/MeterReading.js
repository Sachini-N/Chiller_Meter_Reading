const mongoose = require("mongoose");

const MeterReadingSchema = new mongoose.Schema(
    {
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: [true, "Company reference is required"]
        },
        daikinPanel1: {
            type: Number,
            required: [true, "Daikin Panel 1 reading is required"]
        },
        dunhamBushPanel1: {
            type: Number,
            required: [true, "Dunham-Bush Panel 1 reading is required"]
        },
        daikinPanel2: {
            type: Number,
            required: [true, "Daikin Panel 2 reading is required"]
        },
        dunhamBushPanel2: {
            type: Number,
            required: [true, "Dunham-Bush Panel 2 reading is required"]
        },
        coolingTower: {
            type: Number,
            required: [true, "Cooling Tower reading is required"]
        },
        readingDate: {
            type: Date,
            required: [true, "Reading Date is required"]
        },
        readingTime: {
            type: String,
            required: [true, "Reading Time is required"]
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

