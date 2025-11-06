const Bookmark = require('../models/bookmarkModel');

// ✅ GET /api/v1/bookmarks
exports.getBookmarks = async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user.id })
      .populate('articleId')
      .sort({ createdAt: -1 });
    res.status(200).json(bookmarks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ✅ POST /api/v1/bookmarks
exports.addBookmark = async (req, res) => {
  try {
    const { articleId } = req.body;
    const exists = await Bookmark.findOne({ userId: req.user.id, articleId });
    if (exists) {
      return res.status(409).json({ message: 'Article already bookmarked' });
    }
    const bookmark = await Bookmark.create({ userId: req.user.id, articleId });
    res.status(201).json(bookmark);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ✅ DELETE /api/v1/bookmarks/:articleId
exports.removeBookmark = async (req, res) => {
  try {
    await Bookmark.findOneAndDelete({
      userId: req.user.id,
      articleId: req.params.articleId,
    });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
