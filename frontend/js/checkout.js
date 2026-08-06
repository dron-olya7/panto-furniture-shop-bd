// ==========================================
// СТРАНИЦА ОФОРМЛЕНИЯ ЗАКАЗА
// ==========================================
import { loadPartials } from './loaders/loader.js';
import { getCart, saveCart, updateCartBadge, openCart, renderCart } from './cart.js';
import { api } from './utils/api.js';


// Делаем функции глобальными
window.openCart = openCart;
window.pendingRemoveId = null;

// ==========================================
// ОБНОВЛЕНИЕ КОЛИЧЕСТВА (работает и в попапе, и на checkout)
// ==========================================
window.updateCheckoutQuantity = function(productId, change) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    
    if (item) {
        item.quantity = (item.quantity || 1) + change;
        if (item.quantity <= 0) {
            const index = cart.indexOf(item);
            cart.splice(index, 1);
        }
        saveCart(cart);          // ← сохраняем
        updateCartBadge();       // ← обновляем бейдж
        renderCart();            // ← обновляем попап
        loadCartSummary();       // ← обновляем checkout
    }
};

// ==========================================
// УДАЛЕНИЕ ТОВАРА (работает и в попапе, и на checkout)
// ==========================================
window.removeItemFromCart = function(productId) {
    console.log('🗑️ Removing item:', productId);
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);          // ← сохраняем
    updateCartBadge();       // ← обновляем бейдж
    renderCart();            // ← обновляем попап
    loadCartSummary();       // ← обновляем checkout
};

// ==========================================
// ПОКАЗАТЬ ПОПАП ПОДТВЕРЖДЕНИЯ УДАЛЕНИЯ
// ==========================================
window.showConfirmPopup = function(productId, productName) {
    window.pendingRemoveId = productId;
    const overlay = document.getElementById('confirmOverlay');
    const itemName = document.getElementById('confirmItemName');
    
    if (itemName) {
        itemName.textContent = `"${productName}"`;
    }
    
    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

// ==========================================
// ЗАКРЫТЬ ПОПАП ПОДТВЕРЖДЕНИЯ
// ==========================================
window.closeConfirmPopup = function() {
    const overlay = document.getElementById('confirmOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
    window.pendingRemoveId = null;
};

// ==========================================
// ЗАГРУЗКА ИТОГОВ КОРЗИНЫ
// ==========================================
function loadCartSummary() {
    const cart = getCart();
    const container = document.getElementById('summaryItems');
    const subtotalEl = document.getElementById('subtotal');
    const totalEl = document.getElementById('totalPrice');
    const shippingEl = document.getElementById('shipping');

    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <p>🛒 Your cart is empty</p>
                <a href="shop.html" class="btn-primary">Continue Shopping</a>
            </div>
        `;
        if (subtotalEl) subtotalEl.textContent = '$0.00';
        if (totalEl) totalEl.textContent = '$0.00';
        if (shippingEl) shippingEl.textContent = '$0.00';
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="summary-item" data-id="${item.id}">
            <div class="summary-item-image">
                <img src="image/${item.image}" alt="${item.name}">
            </div>
            <div class="summary-item-info">
                <p class="summary-item-name">${item.name}</p>
                <p class="summary-item-price">$${item.price}</p>
                <div class="summary-item-controls">
                    <button class="qty-btn" onclick="updateCheckoutQuantity(${item.id}, -1)">−</button>
                    <span class="qty-number">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateCheckoutQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <div class="summary-item-right">
                <div class="summary-item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
                <button class="remove-btn" onclick="showConfirmPopup(${item.id}, '${item.name.replace(/'/g, "\\'")}')" title="Remove item">
                    ✕
                </button>
            </div>
        </div>
    `).join('');

    updateCheckoutTotals();
}

// ==========================================
// ОБНОВЛЕНИЕ ИТОГОВ НА CHECKOUT
// ==========================================
function updateCheckoutTotals() {
    const cart = getCart();
    const subtotalEl = document.getElementById('subtotal');
    const totalEl = document.getElementById('totalPrice');
    const shippingEl = document.getElementById('shipping');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 0 ? 15 : 0;
    const total = subtotal + shipping;

    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (shippingEl) shippingEl.textContent = `$${shipping.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

// ==========================================
// ТОЧКА ВХОДА
// ==========================================
document.addEventListener('DOMContentLoaded', async function () {
    console.log('🚀 Checkout Page Starting...');

    try {
        await loadPartials();
        console.log('✅ All partials loaded');

        loadCartSummary();

  

        const scrollBtn = document.getElementById('scrollTopBtn');
        if (scrollBtn) {
            window.addEventListener('scroll', () => {
                scrollBtn.classList.toggle('visible', window.scrollY > 400);
            });
            scrollBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        initHeaderScroll();

        const form = document.getElementById('checkoutForm');
        if (form) {
            form.addEventListener('submit', handleCheckout);
        }

        document.querySelector('.busket')?.addEventListener('click', function(e) {
            e.preventDefault();
            openCart();
        });

        // Инициализация кнопки Remove в попапе подтверждения
        document.getElementById('confirmRemoveBtn')?.addEventListener('click', function() {
            if (window.pendingRemoveId !== null && window.pendingRemoveId !== undefined) {
                window.removeItemFromCart(window.pendingRemoveId);
                window.pendingRemoveId = null;
                window.closeConfirmPopup();
            }
        });

        // Закрытие по клику на оверлей
        document.getElementById('confirmOverlay')?.addEventListener('click', function(e) {
            if (e.target === this) {
                window.closeConfirmPopup();
            }
        });

        // Закрытие по Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                window.closeConfirmPopup();
            }
        });

        console.log('✅ Checkout Page Initialized Successfully');

    } catch (error) {
        console.error('❌ Critical Error:', error);
    }
});

// ==========================================
// ОФОРМЛЕНИЕ ЗАКАЗА
// ==========================================
async function handleCheckout(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('.btn-place-order');

    const data = {
        customer_name: document.getElementById('customer_name').value.trim(),
        customer_email: document.getElementById('customer_email').value.trim(),
        customer_phone: document.getElementById('customer_phone').value.trim(),
        shipping_address: document.getElementById('shipping_address').value.trim(),
        order_notes: document.getElementById('order_notes').value.trim(),
    };

    if (!data.customer_name) {
        alert('Please enter your full name');
        return;
    }
    if (!data.customer_email || !data.customer_email.includes('@')) {
        alert('Please enter a valid email address');
        return;
    }
    if (!data.customer_phone || data.customer_phone.length < 7) {
        alert('Please enter a valid phone number');
        return;
    }
    if (!data.shipping_address) {
        alert('Please enter your shipping address');
        return;
    }

    const cartItems = getCart();
    if (cartItems.length === 0) {
        alert('Your cart is empty');
        return;
    }

    const orderData = {
        items: cartItems,
        total: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 15,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone,
        shipping_address: data.shipping_address,
        order_notes: data.order_notes,
    };

    try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';

        await api.createOrder(orderData);

        localStorage.removeItem('cart');
        updateCartBadge();
        renderCart();

        alert('🎉 Order placed successfully! We will contact you soon.');
        window.location.href = 'index.html';

    } catch (error) {
        console.error('Error placing order:', error);
        alert('❌ Failed to place order. Please try again.');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Place Order';
    }
}

// ==========================================
// ЭФФЕКТ ШАПКИ ПРИ СКРОЛЛЕ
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