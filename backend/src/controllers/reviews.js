const Review = require('../models/Review');

exports.getAll = async (req, res) => {
  try {
    const productId = req.query.productId;
    const reviews = await Review.findAll(productId);
    const stats = await Review.getStats();
    res.json({ reviews, stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.create = async (req, res) => {
  try {
    const review = await Review.create(req.body);
    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};