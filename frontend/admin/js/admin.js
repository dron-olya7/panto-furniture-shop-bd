// ==========================================
// ГЛАВНЫЙ ФАЙЛ АДМИНКИ
// ==========================================

import { checkAuth, logout } from './auth.js';
import { loadStats, loadRecentOrders } from './dashboard.js';
import { initNavigation, initSidebarToggle } from './navigation.js';
import { loadProducts } from './products.js';
import { loadOrders } from './orders.js';
import { loadReviews } from './reviews.js';
import { loadUsers } from './users.js';

const adminUser = checkAuth();

if (adminUser) {
    document.getElementById('adminUser').textContent = adminUser.name || 'Admin';

    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });

    initNavigation();
    initSidebarToggle();

    // Делаем функции глобальными
    window.loadProducts = loadProducts;
    window.loadOrders = loadOrders;
    window.loadReviews = loadReviews;
    window.loadUsers = loadUsers;

    loadStats();
    loadRecentOrders();

    if (document.getElementById('page-products')?.classList.contains('active')) {
        setTimeout(loadProducts, 200);
    }
    if (document.getElementById('page-orders')?.classList.contains('active')) {
        setTimeout(loadOrders, 200);
    }
    if (document.getElementById('page-reviews')?.classList.contains('active')) {
        setTimeout(loadReviews, 200);
    }
    if (document.getElementById('page-users')?.classList.contains('active')) {
        setTimeout(loadUsers, 200);
    }
}