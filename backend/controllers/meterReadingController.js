const MeterReading = require("../models/MeterReading");
const Company = require("../models/Company");
const PDFDocument = require("pdfkit");

// @desc    Get all meter readings
// @route   GET /api/readings
// @access  Private
const getMeterReadings = async (req, res) => {
    try {
        const readings = await MeterReading.find({})
            .populate("company", "name")
            .populate("recordedBy", "name username email")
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

    const {
        companyId,
        daikinPanel1,
        dunhamBushPanel1,
        daikinPanel2,
        dunhamBushPanel2,
        coolingTower,
        readingDate,
        readingTime
    } = req.body;

    if (!companyId) {
        return res.status(400).json({ message: "Company selection is required" });
    }

    const fields = {
        daikinPanel1,
        dunhamBushPanel1,
        daikinPanel2,
        dunhamBushPanel2,
        coolingTower
    };

    for (const [key, value] of Object.entries(fields)) {
        if (value === undefined || value === null || isNaN(value) || value === "") {
            return res.status(400).json({ message: `A valid numeric value is required for ${key}` });
        }
    }

    if (!readingDate) {
        return res.status(400).json({ message: "Reading date is required" });
    }

    if (!readingTime) {
        return res.status(400).json({ message: "Reading time is required" });
    }

    try {
        // Verify company exists
        const companyExists = await Company.findById(companyId);
        if (!companyExists) {
            return res.status(404).json({ message: "Selected company not found" });
        }

        const newReading = await MeterReading.create({
            company: companyId,
            daikinPanel1: Number(daikinPanel1),
            dunhamBushPanel1: Number(dunhamBushPanel1),
            daikinPanel2: Number(daikinPanel2),
            dunhamBushPanel2: Number(dunhamBushPanel2),
            coolingTower: Number(coolingTower),
            readingDate,
            readingTime,
            recordedBy: req.user._id
        });

        // Populate details before sending response
        const populatedReading = await MeterReading.findById(newReading._id)
            .populate("company", "name")
            .populate("recordedBy", "name username email");

        res.status(201).json(populatedReading);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a meter reading
// @route   PUT /api/readings/:id
// @access  Private
const updateMeterReading = async (req, res) => {
    const {
        daikinPanel1,
        dunhamBushPanel1,
        daikinPanel2,
        dunhamBushPanel2,
        coolingTower,
        readingDate,
        readingTime
    } = req.body;

    const fields = {
        daikinPanel1,
        dunhamBushPanel1,
        daikinPanel2,
        dunhamBushPanel2,
        coolingTower
    };

    for (const [key, value] of Object.entries(fields)) {
        if (value === undefined || value === null || isNaN(value) || value === "") {
            return res.status(400).json({ message: `A valid numeric value is required for ${key}` });
        }
    }

    if (!readingDate) {
        return res.status(400).json({ message: "Reading date is required" });
    }

    if (!readingTime) {
        return res.status(400).json({ message: "Reading time is required" });
    }

    try {
        const existingReading = await MeterReading.findById(req.params.id);

        if (!existingReading) {
            return res.status(404).json({ message: "Meter reading not found" });
        }

        // Verify ownership (only the user who recorded it can update it)
        if (existingReading.recordedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "You do not have permission to update this meter reading" });
        }

        existingReading.daikinPanel1 = Number(daikinPanel1);
        existingReading.dunhamBushPanel1 = Number(dunhamBushPanel1);
        existingReading.daikinPanel2 = Number(daikinPanel2);
        existingReading.dunhamBushPanel2 = Number(dunhamBushPanel2);
        existingReading.coolingTower = Number(coolingTower);
        existingReading.readingDate = readingDate;
        existingReading.readingTime = readingTime;

        await existingReading.save();

        const populatedReading = await MeterReading.findById(existingReading._id)
            .populate("company", "name")
            .populate("recordedBy", "name username email");

        res.json(populatedReading);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a meter reading
// @route   DELETE /api/readings/:id
// @access  Private
const deleteMeterReading = async (req, res) => {
    try {
        const existingReading = await MeterReading.findById(req.params.id);

        if (!existingReading) {
            return res.status(404).json({ message: "Meter reading not found" });
        }

        // Verify ownership
        if (existingReading.recordedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "You do not have permission to delete this meter reading" });
        }

        await existingReading.deleteOne();
        res.json({ message: "Meter reading removed successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Export meter readings to PDF
// @route   GET /api/readings/export-pdf
// @access  Private (Admin only)
const exportReadingsPDF = async (req, res) => {
    try {
        const { companyId, month } = req.query;
        
        let query = {};
        if (companyId) {
            query.company = companyId;
        }

        const readings = await MeterReading.find(query)
            .populate('company')
            .populate('recordedBy', 'name username email')
            .sort({ readingDate: -1, readingTime: -1 });

        let filteredReadings = readings;
        if (month) {
            filteredReadings = readings.filter(r => {
                const dateStr = new Date(r.createdAt).toISOString();
                return dateStr.startsWith(month);
            });
        }

        // Determine company name and period
        let companyLabel = "All Companies";
        if (companyId && filteredReadings.length > 0) {
            companyLabel = filteredReadings[0].company?.name || "Selected Company";
        } else if (companyId) {
            const comp = await Company.findById(companyId);
            if (comp) companyLabel = comp.name;
        }

        let monthLabel = "All Months";
        if (month) {
            try {
                monthLabel = new Date(month + "-02").toLocaleString('default', { month: 'long', year: 'numeric' });
            } catch (e) {
                monthLabel = month;
            }
        }

        const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 30 });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Meter_Readings_Report_${companyLabel.replace(/\s+/g, '_')}_${monthLabel.replace(/\s+/g, '_')}.pdf`);
        doc.pipe(res);

        // Header Block
        doc.fillColor('#1d63d3')
           .fontSize(22)
           .font('Helvetica-Bold')
           .text('Chiller Meter Reading System - Report Log', 30, 30);
        
        // Divider line
        doc.strokeColor('#1d63d3')
           .lineWidth(1)
           .moveTo(30, 60)
           .lineTo(812, 60)
           .stroke();

        // Metadata Info
        doc.fillColor('#475569')
           .fontSize(10)
           .font('Helvetica')
           .text(`Company Filter: ${companyLabel}`, 30, 75)
           .text(`Report Period: ${monthLabel}`, 30, 90);

        doc.text(`Generated By: ${req.user.username} (${req.user.role})`, 550, 75, { align: 'right', width: 232 });
        doc.text(`Generated Date: ${new Date().toLocaleString()}`, 550, 90, { align: 'right', width: 232 });

        const tableTop = 120;
        const columns = [
            { label: 'Company', x: 30, width: 140 },
            { label: 'Reading Date', x: 170, width: 90 },
            { label: 'Reading Time', x: 260, width: 90 },
            { label: 'Daikin P1', x: 350, width: 65 },
            { label: 'Dunham P1', x: 415, width: 65 },
            { label: 'Daikin P2', x: 480, width: 65 },
            { label: 'Dunham P2', x: 545, width: 65 },
            { label: 'Cooling Tower', x: 610, width: 90 },
            { label: 'Recorded By', x: 700, width: 112 }
        ];

        // Draw header background
        doc.rect(30, tableTop, 782, 25)
           .fill('#1d63d3');

        // Draw header text
        doc.fillColor('#ffffff')
           .fontSize(10)
           .font('Helvetica-Bold');

        columns.forEach(col => {
            doc.text(col.label, col.x, tableTop + 7, { width: col.width, align: 'center' });
        });

        let y = tableTop + 25;
        doc.font('Helvetica').fillColor('#334155');

        filteredReadings.forEach((r, index) => {
            if (y > 500) {
                doc.addPage({ size: 'A4', layout: 'landscape', margin: 30 });
                // Draw headers again on new page
                doc.rect(30, tableTop, 782, 25).fill('#1d63d3');
                doc.fillColor('#ffffff').font('Helvetica-Bold');
                columns.forEach(col => {
                    doc.text(col.label, col.x, tableTop + 7, { width: col.width, align: 'center' });
                });
                y = tableTop + 25;
                doc.font('Helvetica').fillColor('#334155');
            }

            // Alternating row background
            if (index % 2 === 1) {
                doc.rect(30, y, 782, 22)
                   .fill('#f8fafc');
            }

            // Draw grid line at bottom of row
            doc.strokeColor('#e2e8f0')
               .lineWidth(0.5)
               .moveTo(30, y + 22)
               .lineTo(812, y + 22)
               .stroke();

            doc.fillColor('#334155');
            const companyName = r.company?.name || 'Unknown Company';
            
            let rDate = '';
            if (r.readingDate) {
                try {
                    const d = new Date(r.readingDate);
                    rDate = isNaN(d.getTime()) ? r.readingDate : d.toISOString().split('T')[0];
                } catch (e) {
                    rDate = r.readingDate;
                }
            }

            doc.text(companyName, 35, y + 6, { width: 130, align: 'left' });
            doc.text(rDate, 170, y + 6, { width: 90, align: 'center' });
            doc.text(r.readingTime || '', 260, y + 6, { width: 90, align: 'center' });
            doc.text((r.daikinPanel1 ?? 0).toString(), 350, y + 6, { width: 65, align: 'center' });
            doc.text((r.dunhamBushPanel1 ?? 0).toString(), 415, y + 6, { width: 65, align: 'center' });
            doc.text((r.daikinPanel2 ?? 0).toString(), 480, y + 6, { width: 65, align: 'center' });
            doc.text((r.dunhamBushPanel2 ?? 0).toString(), 545, y + 6, { width: 65, align: 'center' });
            doc.text((r.coolingTower ?? 0).toString(), 610, y + 6, { width: 90, align: 'center' });
            doc.text(r.recordedBy?.name || r.recordedBy?.username || 'Deleted User', 700, y + 6, { width: 112, align: 'center' });

            y += 22;
        });

        doc.end();
    } catch (err) {
        console.error('Error generating PDF:', err);
        res.status(500).json({ message: 'Error generating PDF report' });
    }
};

module.exports = {
    getMeterReadings,
    createMeterReading,
    updateMeterReading,
    deleteMeterReading,
    exportReadingsPDF
};
