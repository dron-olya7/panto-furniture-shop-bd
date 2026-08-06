const { getDb } = require('../db');

class Review {
  static sanitize(str) {
    return str ? String(str).replace(/<[^>]*>?/gm, '') : '';
  }

  static async create(data) {
    const db = await getDb();

    const safeName = this.sanitize(data.user_name);
    const safeText = this.sanitize(data.text);

    if (!safeName || safeName.length < 2 || safeName.length > 50) {
      throw new Error('Имя обязательно (от 2 до 50 символов)');
    }
    if (!data.rating || data.rating < 1 || data.rating > 5) {
      throw new Error('Рейтинг должен быть от 1 до 5');
    }
    if (!data.text || safeText.length === 0 || safeText.length > 1000) {
      throw new Error('Текст отзыва должен быть от 1 до 1000 символов');
    }

    const { product_id, user_role, photo } = data;

    const result = await db.run(`
      INSERT INTO reviews (product_id, user_name, user_role, rating, text, photo)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [product_id || null, safeName, user_role || null, data.rating || 5, safeText, photo || null]);

    if (product_id) {
      await this.updateProductRating(product_id);
    }

    return { id: result.lastID, user_name: safeName, text: safeText, ...data };
  }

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

  static async updateProductRating(productId) {
    const db = await getDb();
    await db.run(`
      UPDATE products 
      SET rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE product_id = ?),
      reviews_count = (SELECT COUNT(*) FROM reviews WHERE product_id = ?)
      WHERE id = ?
    `, [productId, productId, productId]);
  }

  static async getStats(productId = null) {
    const db = await getDb();
    const whereClause = productId ? 'WHERE product_id = ?' : '';
    const params = productId ? [productId] : [];

    const result = await db.get(`
      SELECT COUNT(*) as total, COALESCE(AVG(rating), 0) as average
      FROM reviews ${whereClause}
    `, params);

    return result;
  }

  static async getCount() {
    const db = await getDb();
    const result = await db.get('SELECT COUNT(*) as count FROM reviews');
    return result.count;
  }

  static async delete(id) {
    const db = await getDb();
    await db.run('DELETE FROM reviews WHERE id = ?', id);
  }
}

module.exports = Review;