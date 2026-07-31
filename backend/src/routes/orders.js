const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const rateLimit = require('express-rate-limit');

// Лимитер только для POST
const createLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Слишком частые попытки создания, подождите минуту' }
});

// POST /api/orders
router.post('/', createLimiter, orderController.createOrder);

module.exports = router;