const Review = require('../models/Review');

exports.getReviews = async (req, res, next) => {
  try {
    const { productId } = req.query;
    const reviews = await Review.findAll(productId ? parseInt(productId) : null);
    const stats = await Review.getStats(productId ? parseInt(productId) : null);
    res.json({ reviews, stats });
  } catch (error) {
    next(error);
  }
};

exports.createReview = async (req, res, next) => {
  try {
    const review = await Review.create(req.body);
    res.status(201).json(review);
  } catch (error) {
    // Если ошибка валидации, возвращаем 400, иначе 500
    if (error.message.includes('обязательно') || error.message.includes('Рейтинг') || error.message.includes('Текст')) {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};