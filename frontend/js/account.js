// ==========================================
// ЛИЧНЫЙ КАБИНЕТ ПОЛЬЗОВАТЕЛЯ
// ==========================================

import { loadPartials } from './loaders/loader.js';
import { openCart } from './cart.js';


// Получаем пользователя из localStorage
let currentUser = JSON.parse(localStorage.getItem('user'));

// ==========================================
// ПРОВЕРКА АВТОРИЗАЦИИ
// ==========================================
function checkAuth() {
    if (!currentUser) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// ==========================================
// ИНИЦИАЛИЗАЦИЯ
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
    // Проверяем авторизацию
    if (!checkAuth()) return;

    try {
        // Загружаем Header и Footer
        await loadPartials();
        console.log('✅ Header & Footer loaded');

        // Загружаем данные пользователя
        loadUserProfile();

   

        // Загружаем заказы
        await loadUserOrders();

        // Инициализация навигации по вкладкам
        initTabs();

        // Выход
        document.getElementById('logoutBtn').addEventListener('click', () => {
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });

        // Открытие корзины
        document.querySelector('.busket')?.addEventListener('click', (e) => {
            e.preventDefault();
            openCart();
        });

        // Эффект шапки
        initHeaderScroll();

        console.log('✅ Account page initialized');

    } catch (error) {
        console.error('❌ Error:', error);
    }
});

// ==========================================
// ЗАГРУЗКА ПРОФИЛЯ
// ==========================================
function loadUserProfile() {
    const initials = currentUser.name.charAt(0).toUpperCase();
    document.getElementById('userAvatar').textContent = initials;
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userEmail').textContent = currentUser.email;

    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileDate').textContent = currentUser.created_at 
        ? new Date(currentUser.created_at).toLocaleDateString() 
        : '—';
}

// ==========================================
// ЗАГРУЗКА ЗАКАЗОВ
// ==========================================
async function loadUserOrders() {
    const container = document.getElementById('ordersList');

    try {
        const response = await fetch('/api/orders/user', {
            headers: { 'x-user-id': currentUser.id }
        });

        if (!response.ok) {
            throw new Error('Failed to load orders');
        }

        const data = await response.json();
        const orders = data.orders || [];

        if (orders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>You haven't placed any orders yet.</p>
                    <a href="shop.html" class="btn-primary" style="display:inline-block;margin-top:16px;padding:12px 30px;background:#E58411;color:white;border-radius:8px;text-decoration:none;">Start Shopping</a>
                </div>
            `;
            return;
        }

        container.innerHTML = orders.map(order => {
            const items = JSON.parse(order.items || '[]');
            const itemsText = items.map(item => `${item.name} × ${item.quantity}`).join(', ');
            
            return `
                <div class="order-card">
                    <div class="order-header">
                        <span class="order-id">Order #${order.id}</span>
                        <span class="order-status ${order.status}">${order.status}</span>
                    </div>
                    <div class="order-items">${itemsText}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                        <span class="order-total">$${order.total.toFixed(2)}</span>
                        <span class="order-date">${new Date(order.created_at).toLocaleDateString()}</span>
                    </div>
                </div>
            `;
        }).join('');

    } catch (error) {
        //console.error('Error loading orders:', error);
        container.innerHTML = `
            <div class="empty-state">
                <p>Failed to load orders. Please try again later.</p>
            </div>
        `;
    }
}

// ==========================================
// СМЕНА ПАРОЛЯ
// ==========================================
window.togglePasswordForm = function() {
    const form = document.getElementById('passwordForm');
    form.classList.toggle('active');
    if (!form.classList.contains('active')) {
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmPassword').value = '';
    }
};

window.changePassword = async function() {
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (!newPassword || newPassword.length < 4) {
        alert('Password must be at least 4 characters');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    try {
        const response = await fetch(`/api/users/${currentUser.id}/password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': currentUser.id
            },
            body: JSON.stringify({ password: newPassword })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to change password');
        }

        alert('Password changed successfully!');
        togglePasswordForm();
    } catch (error) {
        console.error('Error changing password:', error);
        alert(error.message || 'Failed to change password. Please try again.');
    }
};

// ==========================================
// НАВИГАЦИЯ ПО ВКЛАДКАМ
// ==========================================
function initTabs() {
    document.querySelectorAll('.account-sidebar .nav-link[data-tab]').forEach(link => {
        link.addEventListener('click', () => {
            // Убираем активные классы
            document.querySelectorAll('.account-sidebar .nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Показываем нужную вкладку
            const tab = link.dataset.tab;
            document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
            document.getElementById(`tab-${tab}`).classList.add('active');
        });
    });
}

// ==========================================
// ЭФФЕКТ ШАПКИ
// ==========================================
function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}