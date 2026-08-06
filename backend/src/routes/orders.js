const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const rateLimit = require('express-rate-limit');
const { requireAuth } = require('../middleware/auth');

const createLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Слишком частые попытки создания, подождите минуту' }
});

// POST /api/orders
router.post('/', createLimiter, orderController.createOrder);

// ✅ ДОБАВЬТЕ ЭТОТ МАРШРУТ
router.get('/user', requireAuth, async (req, res, next) => {
  try {
    const Order = require('../models/Order');
    const orders = await Order.findByUserId(req.user.id);
    res.json({ orders });
  } catch (error) {
    console.error('❌ Error in /api/orders/user:', error);
    next(error);
  }
});

module.exports = router;