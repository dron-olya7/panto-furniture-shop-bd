const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статика для фронтенда
const frontendPath = path.join(__dirname, '../../frontend');
console.log(`📁 Frontend path: ${frontendPath}`);
app.use(express.static(frontendPath));

// API: ПОЛУЧИТЬ ВСЕ ТОВАРЫ С ПАГИНАЦИЕЙ
app.get('/api/products', async (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = await getDb();
    
    const { 
      category, 
      minPrice, 
      maxPrice, 
      search, 
      sort = 'newest',
      page = 1, 
      limit = 12 
    } = req.query;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    
    // ✅ ПОДДЕРЖКА МНОЖЕСТВЕННЫХ КАТЕГОРИЙ
    if (category) {
      // Разделяем категории по запятой (например "Chair,Beds")
      const categories = category.split(',').map(c => c.trim());
      if (categories.length === 1) {
        sql += ' AND category = ?';
        params.push(categories[0]);
      } else if (categories.length > 1) {
        // Создаем IN (?, ?, ...)
        const placeholders = categories.map(() => '?').join(',');
        sql += ` AND category IN (${placeholders})`;
        params.push(...categories);
      }
    }
    
    if (minPrice) {
      sql += ' AND price >= ?';
      params.push(parseFloat(minPrice));
    }
    if (maxPrice) {
      sql += ' AND price <= ?';
      params.push(parseFloat(maxPrice));
    }
    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    const sortMap = {
      'newest': 'id DESC',
      'price_asc': 'price ASC',
      'price_desc': 'price DESC',
      'popular': 'rating DESC, reviews_count DESC'
    };
    sql += ` ORDER BY ${sortMap[sort] || 'id DESC'}`;
    
    sql += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    
    const products = await db.all(sql, params);
    
    // Получаем общее количество
    let countSql = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
    const countParams = [];
    
    if (category) {
      const categories = category.split(',').map(c => c.trim());
      if (categories.length === 1) {
        countSql += ' AND category = ?';
        countParams.push(categories[0]);
      } else if (categories.length > 1) {
        const placeholders = categories.map(() => '?').join(',');
        countSql += ` AND category IN (${placeholders})`;
        countParams.push(...categories);
      }
    }
    if (minPrice) {
      countSql += ' AND price >= ?';
      countParams.push(parseFloat(minPrice));
    }
    if (maxPrice) {
      countSql += ' AND price <= ?';
      countParams.push(parseFloat(maxPrice));
    }
    if (search) {
      countSql += ' AND (name LIKE ? OR description LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }
    const totalResult = await db.get(countSql, countParams);
    
    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalResult.total,
        pages: Math.ceil(totalResult.total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error in /api/products:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// API: ПОЛУЧИТЬ КАТЕГОРИИ
// ==========================================
app.get('/api/categories', async (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = await getDb();
    const categories = await db.all('SELECT DISTINCT category FROM products');
    res.json({ categories: categories.map(c => c.category) });
  } catch (error) {
    console.error('Error in /api/categories:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// API: ПОЛУЧИТЬ ОДИН ТОВАР
// ==========================================
app.get('/api/products/:id', async (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = await getDb();
    const product = await db.get('SELECT * FROM products WHERE id = ?', req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Похожие товары
    const related = await db.all(`
      SELECT * FROM products 
      WHERE category = ? AND id != ? 
      ORDER BY RANDOM() 
      LIMIT 4
    `, [product.category, product.id]);
    
    res.json({ product, related });
  } catch (error) {
    console.error('Error in /api/products/:id:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// API: ОТЗЫВЫ
// ==========================================
app.get('/api/reviews', async (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = await getDb();
    const { productId } = req.query;
    
    let sql = 'SELECT * FROM reviews';
    const params = [];
    if (productId) {
      sql += ' WHERE product_id = ?';
      params.push(productId);
    }
    sql += ' ORDER BY created_at DESC';
    
    const reviews = await db.all(sql, params);
    
    // Статистика
    const stats = await db.get(`
      SELECT 
        COUNT(*) as total,
        COALESCE(AVG(rating), 0) as average
      FROM reviews
      ${productId ? 'WHERE product_id = ?' : ''}
    `, productId ? [productId] : []);
    
    res.json({ reviews, stats });
  } catch (error) {
    console.error('Error in /api/reviews:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reviews', async (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = await getDb();
    const { user_name, user_role, rating, text, product_id } = req.body;
    const result = await db.run(`
      INSERT INTO reviews (user_name, user_role, rating, text, product_id)
      VALUES (?, ?, ?, ?, ?)
    `, [user_name, user_role, rating, text, product_id]);
    
    // Обновляем рейтинг товара
    if (product_id) {
      await db.run(`
        UPDATE products 
        SET rating = (
          SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE product_id = ?
        ),
        reviews_count = (
          SELECT COUNT(*) FROM reviews WHERE product_id = ?
        )
        WHERE id = ?
      `, [product_id, product_id, product_id]);
    }
    
    res.status(201).json({ id: result.lastID, ...req.body });
  } catch (error) {
    console.error('Error in POST /api/reviews:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// API: ЗАКАЗЫ
// ==========================================
app.post('/api/orders', async (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = await getDb();
    const { items, total, customer_name, customer_email, customer_phone } = req.body;
    const result = await db.run(`
      INSERT INTO orders (items, total, customer_name, customer_email, customer_phone)
      VALUES (?, ?, ?, ?, ?)
    `, [JSON.stringify(items), total, customer_name, customer_email, customer_phone]);
    res.status(201).json({ id: result.lastID, ...req.body });
  } catch (error) {
    console.error('Error in POST /api/orders:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = await getDb();
    const orders = await db.all('SELECT * FROM orders ORDER BY created_at DESC');
    res.json({ orders });
  } catch (error) {
    console.error('Error in GET /api/orders:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// HEALTH CHECK
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ==========================================
// CATCH-ALL - отдаем index.html
// ==========================================
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// ==========================================
// ЗАПУСК
// ==========================================
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📁 Frontend: ${frontendPath}`);
  console.log(`📊 API: http://localhost:${PORT}/api/health`);
  
  try {
    const { getDb } = require('./db');
    await getDb();
    console.log('✅ Database connected');
  } catch (error) {
    console.error('❌ Database error:', error.message);
  }
});