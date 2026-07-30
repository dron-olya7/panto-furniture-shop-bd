const { getDb } = require('../db');

class Order {
  static async create(data) {
    const db = await getDb();
    const { items, total, customer_name, customer_email, customer_phone } = data;
    const result = await db.run(`
      INSERT INTO orders (items, total, customer_name, customer_email, customer_phone)
      VALUES (?, ?, ?, ?, ?)
    `, [JSON.stringify(items), total, customer_name, customer_email, customer_phone]);
    return { id: result.lastID, ...data };
  }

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