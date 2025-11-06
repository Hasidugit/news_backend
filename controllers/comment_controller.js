const Comment = require('../models/commentModel');

// ✅ GET /api/v1/articles/:articleId/comments (Public)
exports.getComments = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const comments = await Comment.find({ articleId: req.params.articleId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ✅ POST /api/v1/articles/:articleId/comments (Protected)
exports.addComment = async (req, res) => {
  try {
    const { content } = req.body;
    const userId = req.user?.id; // SAFELY read userId

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized. Please log in to comment.' });
    }
    if (!content) return res.status(400).json({ message: 'Content required' });

    const comment = await Comment.create({
      articleId: req.params.articleId,
      userId: userId, // Use the safely read userId
      content,
    });

    res.status(201).json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ✅ DELETE /api/v1/comments/:commentId - CRITICAL SECURITY FIX APPLIED (Protected)
exports.deleteComment = async (req, res) => {
  try {
    const userId = req.user?.id; // SAFELY read userId

    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized. Please log in to delete comments.' });
    }

    // SECURITY FIX: Find and delete ONLY if the _id AND the userId match
    const comment = await Comment.findOneAndDelete({
      _id: req.params.commentId,
      userId: userId,
    });

    if (!comment) {
      // Returns 404 if comment not found OR user is not the owner
      return res.status(404).json({ message: 'Comment not found or unauthorized to delete' });
    }
    
    res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
