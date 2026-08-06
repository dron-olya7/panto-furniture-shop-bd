// ==========================================
// НАВИГАЦИЯ
// ==========================================

import { loadOrders } from './orders.js';
import { loadReviews } from './reviews.js';
import { loadUsers } from './users.js';

export function initNavigation() {
    document.querySelectorAll('.sidebar-nav a[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;

            document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
            document.getElementById(`page-${page}`).classList.add('active');

            document.getElementById('pageTitle').textContent = link.textContent.trim();

            if (page === 'products' && typeof window.loadProducts === 'function') {
                setTimeout(window.loadProducts, 100);
            }
            if (page === 'orders' && typeof window.loadOrders === 'function') {
                setTimeout(window.loadOrders, 100);
            }
            if (page === 'reviews' && typeof window.loadReviews === 'function') {
                setTimeout(window.loadReviews, 100);
            }
            if (page === 'users' && typeof window.loadUsers === 'function') {
                setTimeout(window.loadUsers, 100);
            }
        });
    });
}

export function initSidebarToggle() {
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('collapsed');
    });
}