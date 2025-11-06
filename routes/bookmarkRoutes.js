const express = require('express');
const router = express.Router();
const { getBookmarks, addBookmark, removeBookmark } = require('../controllers/bookmark_controller');
// const { protect } = require('../middleware/authMiddleware'); // Optional

router.get('/bookmarks', getBookmarks);
router.post('/bookmarks', addBookmark);
router.delete('/bookmarks/:articleId', removeBookmark); 

module.exports = router;
