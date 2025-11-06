const express = require('express');
const router = express.Router();
const articleController = require('../controllers/article_controller');

// CREATE / UPDATE / DELETE
router.post('/articles', articleController.createArticle);
router.put('/articles/:id', articleController.updateArticle);
router.get('/articles', articleController.getAllArticles);
router.delete('/articles/:id', articleController.deleteArticle);

// SPECIFIC FUNCTIONAL ROUTES (put first)
router.get('/articles/feed', articleController.getFeed);
router.get('/articles/trending', articleController.getTrending);

// GET SINGLE ARTICLE (put last to avoid conflicts)
router.get('/articles/:id', articleController.getSingleArticle);

module.exports = router;
