const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
require('dotenv').config();

// Импорт маршрутов
const productRoutes = require('./routes/products');
const reviewRoutes = require('./routes/reviews');
const orderRoutes = require('./routes/orders');
const productController = require('./controllers/productController');

const app = express();
const PORT = process.env.PORT || 8000;

// --- Middleware ---
app.use(cors());
app.use(helmet({
    contentSecurityPolicy: false,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статика
const frontendPath = path.join(__dirname, '../../frontend');
console.log(`📁 Frontend path: ${frontendPath}`);

// ============================================
// ✅ 1. СНАЧАЛА РАЗДАЕМ СТАТИКУ (CSS, JS, IMAGE)
// ============================================
app.use(express.static(frontendPath));

// ============================================
// ✅ 2. ПОТОМ API МАРШРУТЫ
// ============================================
app.use('/api/products', productRoutes);
app.get('/api/categories', productController.getCategories);
app.use('/api/reviews', reviewRoutes);
app.use('/api/orders', orderRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ============================================
// ✅ 3. CATCH-ALL ТОЛЬКО В САМОМ КОНЦЕ
// ============================================
app.get('*', (req, res) => {
    // Если запрашивают файл с расширением - возвращаем 404
    if (req.path.includes('.') && !req.path.startsWith('/api')) {
        return res.status(404).send('File not found');
    }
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