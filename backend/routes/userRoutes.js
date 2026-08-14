const express = require("express");
const { protect, adminOnly } = require("../middleware/auth");
const {
    loginUser,
    getUsers,
    createUser,
    deleteUser,
    updateProfile
} = require("../controllers/userController");

const router = express.Router();

// Public routes
router.post("/auth/login", loginUser);

// General protected routes
router.put("/users/profile", protect, updateProfile);

// Admin-only protected routes
router.get("/users", protect, adminOnly, getUsers);
router.post("/users", protect, adminOnly, createUser);
router.delete("/users/:id", protect, adminOnly, deleteUser);

module.exports = router;
