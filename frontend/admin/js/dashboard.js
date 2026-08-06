// ==========================================
// ДАШБОРД - СТАТИСТИКА И ЗАКАЗЫ
// ==========================================

const adminUser = JSON.parse(localStorage.getItem('adminUser'));

// ==========================================
// ЗАГРУЗКА СТАТИСТИКИ
// ==========================================
export async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats', {
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) {
            throw new Error('Failed to load stats');
        }

        const data = await response.json();

        document.getElementById('statProducts').textContent = data.products || 0;
        document.getElementById('statOrders').textContent = data.orders || 0;
        document.getElementById('statUsers').textContent = data.users || 0;
        document.getElementById('statReviews').textContent = data.reviews || 0;

    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// ==========================================
// ЗАГРУЗКА ПОСЛЕДНИХ ЗАКАЗОВ
// ==========================================
export async function loadRecentOrders() {
    try {
        const adminUser = JSON.parse(localStorage.getItem('adminUser'));
        const response = await fetch('/api/admin/orders', {
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) {
            throw new Error('Failed to load orders');
        }

        const data = await response.json();
        const orders = data.orders || [];
        const tbody = document.getElementById('recentOrders');

        if (!tbody) return;

        if (orders.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #94a3b8;">No orders yet</td></tr>`;
            return;
        }

        const statusColors = {
            'pending': '#f59e0b',
            'processing': '#3b82f6',
            'shipped': '#8b5cf6',
            'delivered': '#22c55e',
            'cancelled': '#ef4444'
        };

        tbody.innerHTML = orders.slice(0, 5).map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>${order.customer_name}</td>
                <td>$${order.total.toFixed(2)}</td>
                <td><span class="status-badge" style="background: ${statusColors[order.status] || '#94a3b8'}">${order.status}</span></td>
                <td>${new Date(order.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Error loading orders:', error);
    }
}