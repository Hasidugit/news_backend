const mongoose = require('mongoose');

// Define a nested schema for user preferences
const PreferenceSchema = new mongoose.Schema({
    // References to Category IDs (stored as ObjectIds)
    topics: {
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
        default: []
    },
    // References to Source IDs (stored as ObjectIds)
    sources: {
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Source' }],
        default: []
    }
}, { _id: false });

const UserSchema = new mongoose.Schema({
    // CORE AUTHENTICATION FIELDS
    email: {
        type: String,
        required: [true, 'Email is required.'],
        unique: true,
        lowercase: true,
        trim: true
    },
    passwordHash: { // Stores the HASHED password (never plaintext)
        type: String,
        required: [true, 'Password hash is required.']
    },
    username: {
        type: String,
        required: [true, 'Username is required.'],
        trim: true,
        minlength: 3
    },

    // PROFILE & PERSONALIZATION FIELDS
    preferences: {
        type: PreferenceSchema,
        default: {}
    },
    readingHistory: { // Last 50 Article IDs read for lightweight personalization
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Article' }],
        default: [],
        maxItems: 50 // Limit the array size in Mongoose
    },
    // Optional field for profile updates
    avatarUrl: {
        type: String,
        default: ''
    }
}, { timestamps: true });

// Ensure email is indexed for fast lookup
UserSchema.index({ email: 1 });

const User = mongoose.model('User', UserSchema);
module.exports = User;
