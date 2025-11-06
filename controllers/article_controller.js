const e = require('express');
const Article = require('../models/articlesModel');

// --- CREATE ARTICLE ---
exports.createArticle = async (req, res) => {
  try {
    const article = new Article(req.body);
    const savedArticle = await article.save();
    res.status(201).json(savedArticle);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Server Error" });
  }
};

// --- GET SINGLE ARTICLE ---
exports.getSingleArticle = async (req, res) => {
  try {
    const articleId = req.params.id.trim();

    const article = await Article.findById(articleId);
    if (!article) return res.status(404).json({ message: "Article not found" });

    // Increment views
    article.views = (article.views || 0) + 1;
    await article.save();

    res.status(200).json(article);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// --- GET ALL ARTICLES (Optional, simple list) ---
exports.getAllArticles = async (req, res) => {
  try {
    const articles = await Article.find().sort({ createdAt: -1 });
    res.status(200).json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// --- UPDATE ARTICLE ---
exports.updateArticle = async (req, res) => {
  try {
    const articleId = req.params.id.trim();
    const article = await Article.findByIdAndUpdate(articleId, req.body, { new: true, runValidators: true });
    if (!article) return res.status(404).json({ message: "Article not found" });
    res.status(200).json(article);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// --- DELETE ARTICLE ---
exports.deleteArticle = async (req, res) => {
  try {
    const articleId = req.params.id.trim();
    const article = await Article.findByIdAndDelete(articleId);
    if (!article) return res.status(404).json({ message: "Article not found" });
    res.status(200).json({ message: "Article deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// --- FEED (paginated + sorted) ---
exports.getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sort = req.query.sort === "popular" ? { views: -1 } : { createdAt: -1 };
    const skip = (page - 1) * limit;

    const articles = await Article.find().sort(sort).skip(skip).limit(limit);
    const total = await Article.countDocuments();

    res.status(200).json({ page, limit, total, articles });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// --- TRENDING ---
exports.getTrending = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const articles = await Article.find().sort({ views: -1, likesCount: -1 }).limit(limit);
    res.status(200).json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// --- SEARCH ARTICLES ---
// SEARCH ARTICLES (allow filtering by source name)
exports.searchArticles = async (req, res) => {
  try {
    const { q, category, source, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (q) filter.$text = { $search: q };
    if (category) filter.category = category;

    let query = Article.find(filter).skip(skip).limit(parseInt(limit));

    if (source) {
      // populate source and filter by name
      query = query.populate({
        path: 'source',
        match: { name: source } // filter by source name
      });
    }

    let articles = await query.exec();

    // If populated source doesn't match, remove those without source
    if (source) {
      articles = articles.filter(a => a.source !== null);
    }

    res.status(200).json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};


// --- GET BY CATEGORY ---
exports.getByCategory = async (req, res) => {
  try {
    const slug = req.params.slug.trim().toLowerCase();
    const articles = await Article.find({ category: slug }).sort({ createdAt: -1 });
    if (!articles.length) return res.status(404).json({ message: "No articles found in this category" });
    res.status(200).json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};


