// ==========================================
// ЗАГРУЗЧИК HTML ЧАСТЕЙ
// ==========================================

export async function loadPartials() {
    console.log('🔄 Starting to load partials...');

    try {
        // 1. Header
        const headerPlaceholder = document.getElementById('header-placeholder');
        if (headerPlaceholder) {
            console.log('🔍 Header placeholder found. Fetching...');
            const response = await fetch('js/templates/header.html');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const html = await response.text();
            headerPlaceholder.innerHTML = html;
            console.log('✅ Header loaded successfully');
            
            initBurgerMenu();
            
            // ✅ ДОБАВЛЯЕМ ИНИЦИАЛИЗАЦИЮ МЕНЮ ПОЛЬЗОВАТЕЛЯ
            try {
                const { initUserMenu } = await import('../user-menu.js');
                initUserMenu();
                console.log('✅ User menu initialized');
            } catch (error) {
                console.warn('⚠️ User menu not initialized:', error);
            }
        } else {
            console.warn('⚠️ Header placeholder not found');
        }

        // 2. Footer
        const footerPlaceholder = document.getElementById('footer-placeholder');
        if (footerPlaceholder) {
            console.log('🔍 Footer placeholder found. Fetching...');
            const response = await fetch('js/templates/footer.html');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const html = await response.text();
            footerPlaceholder.innerHTML = html;
            console.log('✅ Footer loaded successfully');
        } else {
            console.warn('⚠️ Footer placeholder not found');
        }

        // 3. Cart Popup (включает в себя и confirm popup)
        await loadCartPopup();

    } catch (error) {
        console.error('❌ CRITICAL ERROR loading partials:', error);
    }
}

// ==========================================
// ЗАГРУЗКА ПОПАПА КОРЗИНЫ
// ==========================================
export async function loadCartPopup() {
    if (document.getElementById('cartOverlay')) {
        console.log('ℹ️ Cart popup already exists');
        return;
    }

    try {
        console.log('🔍 Loading cart popup...');
        const response = await fetch('js/templates/cart-popup.html');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const html = await response.text();
        document.body.insertAdjacentHTML('beforeend', html);
        console.log('✅ Cart popup loaded successfully');
        
        // Инициализируем обработчик для кнопки Remove в confirm popup
        document.getElementById('confirmRemoveBtn')?.addEventListener('click', function() {
            if (window.pendingRemoveId !== null && window.pendingRemoveId !== undefined) {
                window.removeItemFromCart(window.pendingRemoveId);
                window.pendingRemoveId = null;
                window.closeConfirmPopup();
            }
        });

        // Закрытие confirm popup по клику на оверлей
        document.getElementById('confirmOverlay')?.addEventListener('click', function(e) {
            if (e.target === this) {
                window.closeConfirmPopup();
            }
        });

        // Закрытие confirm popup по Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                window.closeConfirmPopup();
            }
        });

        const { updateCartBadge } = await import('../cart.js');
        updateCartBadge();
        
    } catch (error) {
        console.error('❌ Error loading cart popup:', error);
    }
}

function initBurgerMenu() {
    const burger = document.querySelector('.burger-menu');
    const nav = document.querySelector('.nav');
    
    if (burger && nav) {
        burger.addEventListener('click', () => {
            burger.classList.toggle('active');
            nav.classList.toggle('active');
            document.body.classList.toggle('menu-open');
        });
    }

    // Закрытие меню при клике на ссылку
    document.querySelectorAll('.nav a').forEach(link => {
        link.addEventListener('click', () => {
            burger?.classList.remove('active');
            nav?.classList.remove('active');
            document.body.classList.remove('menu-open');
        });
    });
}