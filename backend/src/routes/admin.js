// ==========================================
// МАРШРУТЫ АДМИНКИ
// ==========================================
const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const User = require('../models/User');

// Все маршруты требуют прав админа
router.use(requireAdmin);

// ==========================================
// СТАТИСТИКА ДЛЯ ДАШБОРДА
// ==========================================
router.get('/stats', async (req, res, next) => {
  try {
    const [products, orders, users, reviews] = await Promise.all([
      Product.getCount(),
      Order.getCount(),
      User.getCount(),
      Review.getCount()
    ]);

    res.json({
      products,
      orders,
      users,
      reviews
    });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// ТОВАРЫ
// ==========================================
router.get('/products', async (req, res, next) => {
  try {
    const products = await Product.findAll({ limit: 100 });
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const product = await Product.update(req.params.id, req.body);
    res.json(product);
  } catch (error) {
    next(error);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    await Product.delete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// ЗАКАЗЫ
// ==========================================
router.get('/orders', async (req, res, next) => {
  try {
    const orders = await Order.findAll();
    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

router.put('/orders/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.updateStatus(req.params.id, status);
    res.json(order);
  } catch (error) {
    next(error);
  }
});

// ==========================================
// ОТЗЫВЫ
// ==========================================
router.get('/reviews', async (req, res, next) => {
  try {
    const reviews = await Review.findAll();
    res.json({ reviews });
  } catch (error) {
    next(error);
  }
});

router.delete('/reviews/:id', async (req, res, next) => {
  try {
    await Review.delete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// ПОЛЬЗОВАТЕЛИ
// ==========================================
router.get('/users', async (req, res, next) => {
    try {
        const users = await User.getAll();
        res.json({ users });
    } catch (error) {
        next(error);
    }
});

router.post('/users', async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;
        
        const existing = await User.findByEmail(email);
        if (existing) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }
        
        const user = await User.create({
            name,
            email,
            password,
            role: role || 'user'
        });
        
        res.status(201).json(user);
    } catch (error) {
        next(error);
    }
});

// ✅ ДОБАВИТЬ: СМЕНА ПАРОЛЯ
router.put('/users/:id/password', async (req, res, next) => {
    try {
        const { password } = req.body;
        if (!password || password.length < 4) {
            return res.status(400).json({ error: 'Password must be at least 4 characters' });
        }
        
        const user = await User.updatePassword(req.params.id, password);
        res.json(user);
    } catch (error) {
        next(error);
    }
});

router.delete('/users/:id', async (req, res, next) => {
    try {
        await User.delete(req.params.id);
        res.json({ success: true });
    } catch (error) {
        next(error);
    }
});

module.exports = router;