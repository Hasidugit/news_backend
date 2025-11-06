// models/article.model.js - Data Access Layer (Mongoose Model)

const mongoose = require('mongoose');

// Mock ObjectId for supporting resources used in the schema
const ObjectId = mongoose.Schema.Types.ObjectId;

const ArticleSchema = new mongoose.Schema({
    // Core Fields
    title: { type: String, required: true, text: true }, // 'text' index for search
    slug: { type: String, required: true, unique: true },
    summary: { type: String, required: true },
    contentHtml: { type: String, required: true },

    // Relationships/Metadata
    source: { type: ObjectId, ref: 'Source', index: true },
    category: { type: ObjectId, ref: 'Category', index: true },
    tags: { type: [String], index: true, default: [] },
    imageUrl: { type: String },

    // Timestamps & Metrics
    publishedAt: { type: Date, required: true, index: -1 }, // Index for sorting (Recent)
    views: { type: Number, default: 0, index: -1 }, // Index for sorting (Popular, Trending)
    
    // Engagement Metric from the user's request
    likesCount: { type: Number, default: 0 },
}, {
    timestamps: true,
    collection: 'articles'
});

// Compound index for efficiency on specific queries can be added here if needed.

module.exports = mongoose.model('Article', ArticleSchema);
