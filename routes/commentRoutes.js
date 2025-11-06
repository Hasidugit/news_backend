const express = require('express');
const router = express.Router();
const commentController = require('../controllers/comment_controller');

// GET /api/articles/:articleId/comments (Retrieves all comments for a specific article)
router.get('/articles/:articleId/comments', commentController.getComments);

// POST /api/articles/:articleId/comments (Creates a new comment on a specific article)
router.post('/articles/:articleId/comments', commentController.addComment);

// DELETE /api/comments/:commentId 
// FIX: This path targets the specific comment ID, as expected by deleteComment controller.
router.delete('/comments/:commentId', commentController.deleteComment);


module.exports = router;
