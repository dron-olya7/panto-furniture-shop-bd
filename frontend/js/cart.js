// ==========================================
// КОРЗИНА - ПОПАП
// ==========================================

// Открыть корзину
export function openCart() {
    const overlay = document.getElementById('cartOverlay');
    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        renderCart();
    }
}

// Закрыть корзину
export function closeCart() {
    const overlay = document.getElementById('cartOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Получить товары из корзины
export function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        return cart.filter(item => 
            item && 
            item.id && 
            item.name && 
            item.name !== 'undefined' &&
            item.price && 
            !isNaN(item.price) &&
            item.image
        );
    } catch {
        return [];
    }
}

// Сохранить корзину
export function saveCart(cart) {
    const cleanCart = cart.filter(item => 
        item && 
        item.id && 
        item.name && 
        item.name !== 'undefined' &&
        item.price && 
        !isNaN(item.price) &&
        item.image
    );
    localStorage.setItem('cart', JSON.stringify(cleanCart));
    updateCartBadge();
}

// Обновить бейдж на иконке
export function updateCartBadge() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const badge = document.querySelector('.cart-badge');
    
    if (badge) {
        if (totalItems > 0) {
            badge.textContent = totalItems;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }
}

// Добавить товар в корзину
export function addToCart(productId, quantity = 1) {
    const id = parseInt(productId);
    if (isNaN(id) || id <= 0) {
        console.error('Invalid product ID:', productId);
        return;
    }

    const cart = getCart();
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 0) + quantity;
        saveCart(cart);
        updateCartBadge();
        showAddToCartFeedback(id);
    } else {
        fetch(`/api/products/${id}`)
            .then(res => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then(data => {
                const product = data.product || data;
                if (!product || !product.name || !product.price) {
                    console.error('Invalid product data:', product);
                    alert('Error loading product data. Please try again.');
                    return;
                }
                
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image || 'default.png',
                    quantity: quantity
                });
                saveCart(cart);
                updateCartBadge();
                showAddToCartFeedback(id);
            })
            .catch(err => {
                console.error('Error adding to cart:', err);
                alert('Failed to add product to cart. Please try again.');
            });
    }
}

// Визуальная обратная связь при добавлении
function showAddToCartFeedback(productId) {
    const btns = document.querySelectorAll(`.plus-btn[onclick*="${productId}"]`);
    btns.forEach(btn => {
        const originalBg = btn.style.background;
        btn.style.background = '#4CAF50';
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.background = originalBg || '';
            btn.style.transform = 'scale(1)';
        }, 300);
    });
}

// Рендер корзины
export function renderCart() {
    const cart = getCart();
    const container = document.getElementById('cartItems');
    const footer = document.getElementById('cartFooter');
    const totalPrice = document.getElementById('cartTotalPrice');
    
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <p>Your cart is empty</p>
                <a href="shop.html" class="btn-primary">Start Shopping</a>
            </div>
        `;
        if (footer) footer.style.display = 'none';
        if (totalPrice) totalPrice.textContent = '$0.00';
        return;
    }
    
    if (footer) footer.style.display = 'block';
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="image/${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-info">
                <p class="cart-item-name">${item.name}</p>
                <p class="cart-item-price">$${item.price}</p>
            </div>
            <div class="cart-item-quantity">
                <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                <span class="qty-number">${item.quantity || 1}</span>
                <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">✕</button>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    if (totalPrice) {
        totalPrice.textContent = `$${total.toFixed(2)}`;
    }
}

// Обновить количество (доступно глобально для HTML onclick)
window.updateQuantity = function(productId, change) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    
    if (item) {
        item.quantity = (item.quantity || 1) + change;
        if (item.quantity <= 0) {
            const index = cart.indexOf(item);
            cart.splice(index, 1);
        }
        saveCart(cart);
        renderCart();
        updateCartBadge();
        
        // ✅ Если мы на странице checkout - обновляем итоги
        if (typeof loadCartSummary === 'function') {
            loadCartSummary();
        }
    }
};

// Удалить товар (доступно глобально для HTML onclick)
window.removeFromCart = function(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    renderCart();
    updateCartBadge();
};

// Перейти к оформлению (доступно глобально для HTML onclick)
window.goToCheckout = function() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    window.location.href = 'checkout.html';
};

// Сделать функции доступными глобально для HTML onclick
window.openCart = openCart;
window.closeCart = closeCart;
window.addToCart = addToCart;

// Закрытие по клику на оверлей
document.addEventListener('DOMContentLoaded', function() {
    const overlay = document.getElementById('cartOverlay');
    if (overlay) {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeCart();
            }
        });
        
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeCart();
            }
        });
    }
    
    const cart = getCart();
    const rawCart = JSON.parse(localStorage.getItem('cart') || '[]');
    if (rawCart.length !== cart.length) {
        saveCart(cart);
    }
    
    updateCartBadge();
});