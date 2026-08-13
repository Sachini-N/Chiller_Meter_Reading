const express = require("express");
const { protect, adminOnly } = require("../middleware/auth");
const {
    getCompanies,
    createCompany,
    deleteCompany
} = require("../controllers/companyController");

const router = express.Router();

// General protected routes
router.get("/companies", protect, getCompanies);

// Admin-only protected routes
router.post("/companies", protect, adminOnly, createCompany);
router.delete("/companies/:id", protect, adminOnly, deleteCompany);

module.exports = router;
