const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
require('dotenv').config();

// Импорт маршрутов
const productRoutes = require('./routes/products');
const reviewRoutes = require('./routes/reviews');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const productController = require('./controllers/productController');
const User = require('./models/User');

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
// ✅ 1. СНАЧАЛА РАЗДАЕМ СТАТИКУ
// ============================================
app.use(express.static(frontendPath));

// ============================================
// ✅ 2. API МАРШРУТЫ
// ============================================
app.use('/api/products', productRoutes);
app.get('/api/categories', productController.getCategories);
app.use('/api/reviews', reviewRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ==========================================
// АВТОРИЗАЦИЯ
// ==========================================
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findByEmail(email);
        
        if (!user || user.password !== password) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            created_at: user.created_at
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/auth/me', async (req, res) => {
    const userId = req.headers['x-user-id'];
    if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    const user = await User.findById(parseInt(userId));
    if (!user) {
        return res.status(401).json({ error: 'User not found' });
    }
    res.json(user);
});

// ==========================================
// РЕГИСТРАЦИЯ
// ==========================================
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        const existing = await User.findByEmail(email);
        if (existing) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }
        
        const user = await User.create({
            name,
            email,
            password,
            role: 'user'
        });
        
        res.status(201).json(user);
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ==========================================
// ПОЛУЧЕНИЕ ЗАКАЗА ПО ID
// ==========================================
app.get('/api/orders/:id', async (req, res, next) => {
    try {
        const Order = require('./models/Order');
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        res.json({ order });
    } catch (error) {
        next(error);
    }
});

// ============================================
// ✅ 3. CATCH-ALL ТОЛЬКО В САМОМ КОНЦЕ
// ============================================
app.get('*', (req, res) => {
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