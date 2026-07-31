const { getDb } = require('../db');

class Order {
  static async create(data) {
    const { items, total, customer_name, customer_email, customer_phone } = data;

    // 1. Валидация
    if (!customer_name || !customer_phone) {
      throw new Error('Имя и телефон обязательны');
    }
    
    const phoneRegex = /^[\d\s\+\-\(\)]{7,20}$/;
    if (!phoneRegex.test(customer_phone)) {
      throw new Error('Некорректный формат телефона');
    }

    if (customer_email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customer_email)) {
        throw new Error('Некорректный формат Email');
      }
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new Error('Корзина пуста');
    }

    const db = await getDb();
    const result = await db.run(`
      INSERT INTO orders (items, total, customer_name, customer_email, customer_phone)
      VALUES (?, ?, ?, ?, ?)
    `, [JSON.stringify(items), total, customer_name, customer_email, customer_phone]);
    
    return { id: result.lastID, ...data };
  }

  // ... остальные методы (findAll, findById, updateStatus) оставляем как есть ...
  static async findAll() {
    const db = await getDb();
    return db.all('SELECT * FROM orders ORDER BY created_at DESC');
  }

  static async findById(id) {
    const db = await getDb();
    return db.get('SELECT * FROM orders WHERE id = ?', id);
  }

  static async updateStatus(id, status) {
    const db = await getDb();
    await db.run('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  }
}

module.exports = Order;