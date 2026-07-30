const { getDb } = require('../db');

class Review {
  static async findAll(productId = null) {
    const db = await getDb();
    let sql = 'SELECT * FROM reviews';
    const params = [];
    if (productId) {
      sql += ' WHERE product_id = ?';
      params.push(productId);
    }
    sql += ' ORDER BY created_at DESC';
    return db.all(sql, params);
  }

  static async create(data) {
    const db = await getDb();
    const { product_id, user_name, user_role, rating, text, photo } = data;
    const result = await db.run(`
      INSERT INTO reviews (product_id, user_name, user_role, rating, text, photo)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [product_id || null, user_name, user_role || null, rating || 5, text, photo || null]);
    
    // Обновляем рейтинг продукта
    if (product_id) {
      await this.updateProductRating(product_id);
    }
    
    return { id: result.lastID, ...data };
  }

  static async updateProductRating(productId) {
    const db = await getDb();
    await db.run(`
      UPDATE products 
      SET rating = (
        SELECT AVG(rating) FROM reviews WHERE product_id = ?
      ),
      reviews_count = (
        SELECT COUNT(*) FROM reviews WHERE product_id = ?
      )
      WHERE id = ?
    `, [productId, productId, productId]);
  }

  static async getStats() {
    const db = await getDb();
    const total = await db.get('SELECT COUNT(*) as total FROM reviews');
    const avg = await db.get('SELECT AVG(rating) as avg FROM reviews');
    return { total: total.total, average: avg.avg || 0 };
  }
}

module.exports = Review;