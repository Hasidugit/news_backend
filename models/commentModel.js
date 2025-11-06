const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    articleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: true,
      index: true, // Indexed for faster retrieval
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Indexed for attribution
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: -1, // Descending index for latest comments first
    },
  },
  { timestamps: false } // createdAt is manually controlled
);

module.exports = mongoose.model('Comment', commentSchema);
