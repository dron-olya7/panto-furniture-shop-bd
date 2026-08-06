// ==========================================
// УПРАВЛЕНИЕ ЗАКАЗАМИ
// ==========================================

const adminUser = JSON.parse(localStorage.getItem('adminUser'));
let orders = [];

// ==========================================
// ЗАГРУЗКА ЗАКАЗОВ
// ==========================================
export async function loadOrders() {
    try {
        const adminUser = JSON.parse(localStorage.getItem('adminUser'));
        const response = await fetch('/api/admin/orders', {
            headers: { 
                'x-user-id': adminUser.id 
            }
        });

        if (!response.ok) throw new Error('Failed to load orders');

        const data = await response.json();
        orders = data.orders || [];
        renderOrders();
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('ordersGrid').innerHTML = `
            <div class="error-message">Failed to load orders. Please try again.</div>
        `;
    }
}

// ==========================================
// РЕНДЕР ЗАКАЗОВ
// ==========================================
function renderOrders() {
    const container = document.getElementById('ordersGrid');

    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No orders yet.</p>
            </div>
        `;
        return;
    }

    const statusColors = {
        'pending': '#f59e0b',
        'processing': '#3b82f6',
        'shipped': '#8b5cf6',
        'delivered': '#22c55e',
        'cancelled': '#ef4444'
    };

    container.innerHTML = orders.map(order => `
        <div class="order-row" data-id="${order.id}">
            <div class="order-cell">#${order.id}</div>
            <div class="order-cell"><strong>${order.customer_name}</strong><br><span style="font-size:12px;color:#94a3b8;">${order.customer_email || 'No email'}</span></div>
            <div class="order-cell">$${order.total.toFixed(2)}</div>
            <div class="order-cell">
                <span class="status-badge" style="background: ${statusColors[order.status] || '#94a3b8'}">
                    ${order.status}
                </span>
            </div>
            <div class="order-cell">${new Date(order.created_at).toLocaleDateString()}</div>
            <div class="order-cell">
                <select class="status-select" onchange="window.updateOrderStatus(${order.id}, this.value)">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </div>
            <div class="order-cell">
                <button class="btn-view" onclick="window.viewOrder(${order.id})">👁️</button>
            </div>
        </div>
    `).join('');
}

// ==========================================
// ОБНОВЛЕНИЕ СТАТУСА ЗАКАЗА
// ==========================================
window.updateOrderStatus = async function(id, status) {
    try {
        const response = await fetch(`/api/admin/orders/${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': adminUser.id
            },
            body: JSON.stringify({ status })
        });

        if (!response.ok) throw new Error('Failed to update status');

        alert('Order status updated successfully!');
        await loadOrders();
    } catch (error) {
        console.error('Error updating order status:', error);
        alert('Failed to update order status. Please try again.');
    }
};

// ==========================================
// ПРОСМОТР ЗАКАЗА
// ==========================================
window.viewOrder = async function(id) {
    try {
        // Используем тот же API, что и для списка заказов
        const adminUser = JSON.parse(localStorage.getItem('adminUser'));
        const response = await fetch('/api/admin/orders', {
            headers: { 'x-user-id': adminUser.id }
        });
        
        if (!response.ok) throw new Error('Failed to load orders');
        
        const data = await response.json();
        const orders = data.orders || [];
        const order = orders.find(o => o.id === id);
        
        if (!order) {
            alert('Order not found');
            return;
        }

        const items = JSON.parse(order.items || '[]');
        let itemsHtml = items.map(item => `
            <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9;">
                <span>${item.name} × ${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');

        alert(`
🛒 Order #${order.id}
━━━━━━━━━━━━━━━━━━━━━━━━
Customer: ${order.customer_name}
Email: ${order.customer_email || 'No email'}
Phone: ${order.customer_phone || 'No phone'}
Status: ${order.status}
Total: $${order.total.toFixed(2)}
━━━━━━━━━━━━━━━━━━━━━━━━
Items:
${itemsHtml}
        `);
    } catch (error) {
        console.error('Error viewing order:', error);
        alert('Failed to load order details');
    }
};

// Делаем функции глобальными
window.loadOrders = loadOrders;