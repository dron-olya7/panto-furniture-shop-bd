const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const rateLimit = require('express-rate-limit');

// Лимитер только для POST
const createLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Слишком частые попытки создания, подождите минуту' }
});

// GET /api/reviews
router.get('/', reviewController.getReviews);

// POST /api/reviews (с лимитером)
router.post('/', createLimiter, reviewController.createReview);

module.exports = router;