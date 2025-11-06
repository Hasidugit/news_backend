// routes/user.routes.js - Defines API paths for authentication and user management

const express = require('express');
const router = express.Router();
const userController = require('../controllers/user_controller');
const jwt = require('jsonwebtoken');
const User = require('../models/usersModel'); // Need the User model to check existence

// --- Configuration Constant (MUST BE REPLACED WITH REAL ENV VARIABLE) ---
const JWT_SECRET = 'YOUR_SECRET_KEY'; // !!! Use the SAME secret as your controller !!!

// --- REAL JWT AUTHENTICATION MIDDLEWARE ---
const protect = async (req, res, next) => {
    let token;

    // 1. Check if token exists in the Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        // Example: "Bearer [token]"
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        // HTTP 401: Unauthorized - No token provided
        return res.status(401).json({ message: 'Authentication failed. Please log in to get access.' });
    }

    try {
        // 2. Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 3. Check if user still exists (a good practice for security)
        const currentUser = await User.findById(decoded.id).select('-passwordHash');

        if (!currentUser) {
            // User might have been deleted since the token was issued
            return res.status(401).json({ message: 'The user belonging to this token no longer exists.' });
        }

        // 4. Attach user data to the request
        req.userId = currentUser._id;
        req.user = currentUser; // Attach the full user object (excluding passwordHash)
        
        next();

    } catch (error) {
        // Token is invalid (expired, wrong signature, etc.)
        return res.status(401).json({ message: 'Invalid token or token expired.' });
    }
};

// --- PUBLIC ROUTES (Authentication) ---
// POST /api/v1/auth/register
router.post('/auth/register', userController.register);

// POST /api/v1/auth/login
router.post('/auth/login', userController.login);

// --- PROTECTED ROUTES (User Profile Management) ---
// All routes below this line must pass the 'protect' JWT check

// GET /api/v1/users/me - Retrieve authenticated user profile
router.get('/users/me', protect, userController.getProfile);

// PUT /api/v1/users/me - Update user profile (username, avatar, etc.)
router.put('/users/me', protect, userController.updateProfile);

// PUT /api/v1/users/me/preferences - Update personalization settings (topics, sources)
router.put('/users/me/preferences', protect, userController.updatePreferences);

// GET /api/v1/users - Retrieve a list of all users 
router.get('/users', protect, userController.getAllUsers); // You may want to add an 'isAdmin' check here

module.exports = router;