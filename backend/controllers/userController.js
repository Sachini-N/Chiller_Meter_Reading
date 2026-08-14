const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { JWT_SECRET } = require("../middleware/auth");

// Helper to generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, JWT_SECRET, { expiresIn: "30d" });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Please provide your email address" });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase().trim() });

        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: "Invalid email address" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users (Only Admin)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select("-password");
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new user (Only Admin)
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
    const { name, username, email, role } = req.body;

    if (!name || !username || !email) {
        return res.status(400).json({ message: "Please provide name, username, and email" });
    }

    try {
        // Check if user already exists
        const userExists = await User.findOne({ 
            $or: [
                { email: email.toLowerCase().trim() },
                { username: username.toLowerCase().trim() }
            ] 
        });
        if (userExists) {
            return res.status(400).json({ message: "User with this email or username already exists" });
        }

        // Enforce the 3-user system limit (Admin + 2 users)
        const totalUsers = await User.countDocuments({});
        if (totalUsers >= 3) {
            return res.status(400).json({
                message: "System limit reached. This system only supports 3 users (Admin + 2 other users)."
            });
        }

        // Create the user
        const newUser = await User.create({
            name,
            username: username.toLowerCase().trim(),
            email: email.toLowerCase().trim(),
            role: role || "user"
        });

        res.status(201).json({
            _id: newUser._id,
            name: newUser.name,
            username: newUser.username,
            email: newUser.email,
            role: newUser.role,
            createdAt: newUser.createdAt
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete user (Only Admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const userToDelete = await User.findById(req.params.id);

        if (!userToDelete) {
            return res.status(404).json({ message: "User not found" });
        }

        // Prevent deleting the last admin
        if (userToDelete.role === "admin") {
            const adminCount = await User.countDocuments({ role: "admin" });
            if (adminCount <= 1) {
                return res.status(400).json({ message: "Cannot delete the last admin user" });
            }
        }

        await User.deleteOne({ _id: req.params.id });
        res.json({ message: "User removed successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile details
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
    const { name, username, email } = req.body;

    if (!name || !username || !email) {
        return res.status(400).json({ message: "Please provide name, username, and email" });
    }

    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if username is already taken by another user
        if (username.toLowerCase().trim() !== user.username) {
            const usernameExists = await User.findOne({ username: username.toLowerCase().trim() });
            if (usernameExists) {
                return res.status(400).json({ message: "Username is already in use" });
            }
            user.username = username.toLowerCase().trim();
        }

        // Check if email is already taken by another user
        if (email.toLowerCase().trim() !== user.email) {
            const emailExists = await User.findOne({ email: email.toLowerCase().trim() });
            if (emailExists) {
                return res.status(400).json({ message: "Email is already in use" });
            }
            user.email = email.toLowerCase().trim();
        }

        user.name = name;
        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            username: user.username,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    loginUser,
    getUsers,
    createUser,
    deleteUser,
    updateProfile
};
