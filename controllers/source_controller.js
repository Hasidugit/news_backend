const Source = require('../models/sourceModel');

// ✅ GET /api/v1/sources
exports.getSources = async (req, res) => {
  try {
    const sources = await Source.find().sort({ name: 1 });
    res.status(200).json(sources);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
