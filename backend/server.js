const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");
const userRoutes = require("./routes/userRoutes");
const companyRoutes = require("./routes/companyRoutes");
const meterReadingRoutes = require("./routes/meterReadingRoutes");

const app = express();

// Connect MongoDB and Seed Admin
const initApp = async () => {
    await connectDB();

    // Seed default admin if no admin exists
    try {
        const adminExists = await User.findOne({ role: "admin" });
        if (!adminExists) {
            console.log("No admin found. Seeding default admin user...");
            await User.create({
                name: process.env.ADMIN_NAME || "System Administrator",
                username: process.env.ADMIN_USERNAME || "admin",
                email: process.env.ADMIN_EMAIL || "admin@chiller.com",
                role: process.env.ADMIN_ROLE || "admin"
            });
            console.log("----------------------------------------");
            console.log("Default admin seeded successfully!");
            console.log(`Email: ${process.env.ADMIN_EMAIL || "admin@chiller.com"}`);
            console.log("----------------------------------------");
        }
    } catch (error) {
        console.error("Error seeding default admin:", error.message);
    }
};

initApp();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", userRoutes);
app.use("/api", companyRoutes);
app.use("/api", meterReadingRoutes);

// Root route
app.get("/", (req, res) => {
    res.send("Chiller Meter Reading API is running.");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
// Server reloaded with name population support