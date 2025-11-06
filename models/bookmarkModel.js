// models/bookmarkModel.js

const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Fast lookups by user
    },
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: true,
      index: true, // Fast lookups by article
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false, // createdAt handled manually above
    versionKey: false, // removes __v
  }
);

// ✅ Optional compound index to prevent duplicate bookmarks (same user + same article)
bookmarkSchema.index({ userId: 1, articleId: 1 }, { unique: true });

// ✅ Index for sorting bookmarks by newest first
bookmarkSchema.index({ createdAt: -1 });

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

module.exports = Bookmark;
