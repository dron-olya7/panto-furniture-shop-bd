const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Импорт маршрутов
const productRoutes = require('./routes/products');
const reviewRoutes = require('./routes/reviews');
const orderRoutes = require('./routes/orders');

// Импорт контроллера для отдельного маршрута категорий
const productController = require('./controllers/productController');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // лимит запросов
  message: { error: 'Слишком много запросов, попробуйте позже' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(cors());
app.use(helmet());
//app.use(limiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статика
const frontendPath = path.join(__dirname, '../../frontend');
console.log(`📁 Frontend path: ${frontendPath}`);
app.use(express.static(frontendPath));

// --- API Routes ---
// Товары (список и по ID)
app.use('/api/products', productRoutes);

// Категории (отдельный маршрут, вызывающий метод контроллера напрямую)
app.get('/api/categories', productController.getCategories);

// Отзывы
app.use('/api/reviews', reviewRoutes);

// Заказы
app.use('/api/orders', orderRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Catch-all для SPA (отдаем index.html для всех неизвестных путей)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error('🔥 Global Error:', err.stack);
  if (res.headersSent) return next(err);
  
  const status = err.status || err.statusCode || 500;
  const message = process.env.NODE_ENV === 'development' ? err.message : 'Внутренняя ошибка сервера';
  
  res.status(status).json({ error: message, status });
});

// Запуск
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  try {
    const { getDb } = require('./db');
    await getDb();
    console.log('✅ Database connected & MVC Architecture Ready');
  } catch (error) {
    console.error('❌ Database error:', error.message);
  }
});