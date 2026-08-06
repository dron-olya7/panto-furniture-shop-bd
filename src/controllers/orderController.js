const Order = require('../models/Order');

exports.createOrder = async (req, res, next) => {
  try {
    const order = await Order.create(req.body);
    res.status(201).json(order);
  } catch (error) {
    if (error.message.includes('обязательно') || error.message.includes('формат') || error.message.includes('Корзина')) {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};

// Можно добавить админский метод для просмотра заказов, если понадобится
// exports.getOrders = async (req, res, next) => { ... }