const Company = require("../models/Company");

// @desc    Get all companies
// @route   GET /api/companies
// @access  Private
const getCompanies = async (req, res) => {
    try {
        const companies = await Company.find({}).sort({ name: 1 });
        res.json(companies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new company
// @route   POST /api/companies
// @access  Private/Admin
const createCompany = async (req, res) => {
    const { name } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({ message: "Company name is required" });
    }

    try {
        // Check if company already exists
        const companyExists = await Company.findOne({ name: name.trim() });
        if (companyExists) {
            return res.status(400).json({ message: "Company already exists" });
        }

        const newCompany = await Company.create({
            name: name.trim()
        });

        res.status(201).json(newCompany);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a company
// @route   DELETE /api/companies/:id
// @access  Private/Admin
const deleteCompany = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);

        if (!company) {
            return res.status(404).json({ message: "Company not found" });
        }

        await Company.deleteOne({ _id: req.params.id });
        res.json({ message: "Company removed successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCompanies,
    createCompany,
    deleteCompany
};
