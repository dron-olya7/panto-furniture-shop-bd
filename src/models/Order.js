const { getDb } = require('../db');

class Order {
  static async create(data) {
    const { items, total, customer_name, customer_email, customer_phone, shipping_address, order_notes, user_id } = data;

    if (!customer_name || !customer_phone) {
      throw new Error('Имя и телефон обязательны');
    }

    const db = await getDb();
    const result = await db.run(`
      INSERT INTO orders (items, total, customer_name, customer_email, customer_phone, shipping_address, order_notes, user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      JSON.stringify(items),
      total,
      customer_name,
      customer_email || null,
      customer_phone,
      shipping_address || '',
      order_notes || '',
      user_id || null
    ]);

    return { id: result.lastID, ...data };
  }

  static async findAll() {
    const db = await getDb();
    return db.all('SELECT * FROM orders ORDER BY created_at DESC');
  }

  // ✅ ДОБАВЬТЕ ЭТОТ МЕТОД
  static async findByUserId(userId) {
    const db = await getDb();
    return db.all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', userId);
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

  static async getCount() {
    const db = await getDb();
    const result = await db.get('SELECT COUNT(*) as count FROM orders');
    return result.count;
  }
}

module.exports = Order;