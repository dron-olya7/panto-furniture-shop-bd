const { getDb } = require('../db');

class Product {
  static async findAll(filters = {}) {
    const db = await getDb();
    let sql = 'SELECT * FROM products';
    const params = [];
    const conditions = [];

    if (filters.category) {
      const categories = filters.category.split(',').map(c => c.trim());
      if (categories.length === 1) {
        conditions.push('category = ?');
        params.push(categories[0]);
      } else {
        const placeholders = categories.map(() => '?').join(',');
        conditions.push(`category IN (${placeholders})`);
        params.push(...categories);
      }
    }
    if (filters.minPrice) {
      conditions.push('price >= ?');
      params.push(filters.minPrice);
    }
    if (filters.maxPrice) {
      conditions.push('price <= ?');
      params.push(filters.maxPrice);
    }
    if (filters.search) {
      conditions.push('name LIKE ?');
      params.push(`%${filters.search}%`);
    }

    if (conditions.length) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    if (filters.sort) {
      const sortMap = {
        'price_asc': 'price ASC',
        'price_desc': 'price DESC',
        'popular': 'rating DESC, reviews_count DESC',
        'newest': 'created_at DESC',
      };
      sql += ` ORDER BY ${sortMap[filters.sort] || 'id DESC'}`;
    } else {
      sql += ' ORDER BY id DESC';
    }

    if (filters.limit) {
      sql += ' LIMIT ?';
      params.push(filters.limit);
    }
    if (filters.offset) {
      sql += ' OFFSET ?';
      params.push(filters.offset);
    }

    return db.all(sql, params);
  }

  static async findById(id) {
    const db = await getDb();
    return db.get('SELECT * FROM products WHERE id = ?', id);
  }

  static async findRelated(category, excludeId, limit = 4) {
    const db = await getDb();
    return db.all(`
      SELECT * FROM products 
      WHERE category = ? AND id != ? 
      ORDER BY RANDOM() 
      LIMIT ?
    `, [category, excludeId, limit]);
  }

  static async getCategories() {
    const db = await getDb();
    const rows = await db.all('SELECT DISTINCT category FROM products');
    return rows.map(r => r.category);
  }

  static async getCount(filters = {}) {
    const db = await getDb();
    let sql = 'SELECT COUNT(*) as count FROM products';
    const params = [];
    const conditions = [];

    if (filters.category) {
      conditions.push('category = ?');
      params.push(filters.category);
    }

    if (conditions.length) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    const result = await db.get(sql, params);
    return result.count;
  }

  static async create(data) {
    const db = await getDb();
    const { name, category, price, old_price, image, description, badge, in_stock } = data;
    const result = await db.run(`
      INSERT INTO products (name, category, price, old_price, image, description, badge, in_stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, category, price, old_price || null, image || null, description || null, badge || null, in_stock !== undefined ? in_stock : 1]);
    return this.findById(result.lastID);
  }

  static async update(id, data) {
    const db = await getDb();
    const { name, category, price, old_price, image, description, badge, in_stock } = data;
    await db.run(`
      UPDATE products 
      SET name = ?, category = ?, price = ?, old_price = ?, image = ?, description = ?, badge = ?, in_stock = ?
      WHERE id = ?
    `, [name, category, price, old_price || null, image || null, description || null, badge || null, in_stock !== undefined ? in_stock : 1, id]);
    return this.findById(id);
  }

  static async delete(id) {
    const db = await getDb();
    await db.run('DELETE FROM products WHERE id = ?', id);
  }
}

module.exports = Product;