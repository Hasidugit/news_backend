const User = require('../models/usersModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// --- Configuration Constants (MUST BE REPLACED WITH REAL ENV VARIABLES) ---
const JWT_SECRET = 'YOUR_SECRET_KEY'; // !!! REPLACE WITH process.env.JWT_SECRET !!!
const JWT_EXPIRES_IN = '1d'; // Token expiration time

// Utility function to generate a JWT token
const signToken = (id) => {
    return jwt.sign({ id }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
    });
};

// --- PUBLIC AUTHENTICATION CONTROLLERS ---

// POST /api/auth/register
// POST /api/auth/register
exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Missing username, email, or password.' });
        }

        // 1. Check if the user already exists (by email)
        if (await User.findOne({ email })) {
            return res.status(400).json({ message: 'User with this email already exists.' });
        }
        
        // 2. Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Create the new user in the database
        const newUser = await User.create({
            username,
            email,
            passwordHash: hashedPassword, // Store the hash
        });

        // 4. Generate JWT token
        const token = signToken(newUser._id);
        
        // 5. Respond with success
        res.status(201).json({ 
            message: 'User registered successfully.', 
            userId: newUser._id, 
            token: token,
            user: { _id: newUser._id, username: newUser.username, email: newUser.email }
        });
    } catch (error) {
        console.error('Registration error:', error);
        
        // --- FIX: Robust Mongoose/Validation Error Handling ---
        
        // 1. Mongoose Validation Error (e.g., username minlength: 3 failed)
        if (error.name === 'ValidationError') {
            const validationMessages = Object.values(error.errors).map(val => val.message);
            // Return 400 with a detailed error message
            return res.status(400).json({ 
                message: validationMessages.join('; ') || 'Input validation failed.',
                error: error.message 
            });
        }
        
        // 2. MongoDB Duplicate Key Error (E11000 - Backup check for unique constraints)
        if (error.code === 11000) {
            return res.status(400).json({ 
                message: 'User with this email already exists.', 
                error: error.message 
            });
        }
        
        // 3. Default to 500 for true server/DB connection failures
        res.status(500).json({ 
            message: 'Registration failed due to an unexpected server error.', 
            error: error.message 
        });
    }
};

// ... (Rest of your controller file)
// POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Missing email or password.' });
        }

        // 1. Find user by email, explicitly selecting the passwordHash
        const user = await User.findOne({ email }).select('+passwordHash');

        // 2. Check if user exists AND if the password is correct
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            // HTTP 401 for unauthorized access (invalid credentials)
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        // 3. Generate JWT token
        const token = signToken(user._id);

        // 4. Respond with success
        res.status(200).json({ 
            message: 'Login successful.', 
            userId: user._id, 
            token: token,
            user: { _id: user._id, username: user.username, email: user.email }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Authentication failed due to a server error.' });
    }
};

// --- PROTECTED USER PROFILE CONTROLLERS ---

// GET /api/v1/users/me
exports.getProfile = async (req, res) => {
    try {
        // req.userId is supplied by the actual authentication middleware
        const userId = req.userId; 
        
        // Find user by ID, excluding sensitive fields like passwordHash
        const user = await User.findById(userId).select('-passwordHash');

        if (!user) {
            // This should only happen if the user was deleted after authentication
            return res.status(404).json({ message: 'User not found.' });
        }
        
        // Respond with the filtered user profile
        res.status(200).json(user);
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Server error retrieving profile.' });
    }
};

// PUT /api/v1/users/me (Updates username, avatarUrl)
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const { username, avatarUrl } = req.body;
        
        if (!username && !avatarUrl) {
             return res.status(400).json({ message: 'No fields provided for update.' });
        }
        
        // 1. Prepare data for the update
        const updateData = {};
        if (username) updateData.username = username;
        if (avatarUrl) updateData.avatarUrl = avatarUrl;
        
        // 2. Find and update the user document
        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            { $set: updateData },
            { new: true, runValidators: true } // Return the new document and run Mongoose validators
        ).select('-passwordHash'); // Exclude the hash from the response

        if (!updatedUser) {
             return res.status(404).json({ message: 'User not found.' });
        }

        res.status(200).json({ 
            message: 'Profile updated successfully.', 
            user: updatedUser 
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(400).json({ message: 'Failed to update profile.', error: error.message });
    }
};

// PUT /api/v1/users/me/preferences (Updates topics and sources)
exports.updatePreferences = async (req, res) => {
    try {
        const userId = req.userId;
        // Topics and sources are Array<ObjectId>
        const { topics, sources } = req.body;

        if (!topics && !sources) {
             return res.status(400).json({ message: 'No preferences provided for update.' });
        }

        // 1. Prepare the nested update data
        const updateData = {};
        if (topics) updateData['preferences.topics'] = topics;
        if (sources) updateData['preferences.sources'] = sources;

        // 2. Find and update the user document
        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('preferences -_id'); // Only return the preferences object

        if (!updatedUser) {
             return res.status(404).json({ message: 'User not found.' });
        }

        res.status(200).json({ 
            message: 'Preferences updated successfully.', 
            preferences: updatedUser.preferences 
        });
    } catch (error) {
        console.error('Update preferences error:', error);
        res.status(400).json({ message: 'Failed to update preferences.', error: error.message });
    }
};

// GET /api/v1/users (Show all users details)
exports.getAllUsers = async (req, res) => {
    try {
        // NOTE: A real app MUST include authorization (e.g., check for 'admin' role) here.
        // For testing purposes, we fetch all users.

        // 1. Fetch all users, excluding the passwordHash
        const users = await User.find().select('-passwordHash');
        
        // 2. Respond with the list of users
        res.status(200).json({
            message: 'All users retrieved successfully.',
            count: users.length,
            users: users
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ message: 'Server error retrieving users list.' });
    }
};