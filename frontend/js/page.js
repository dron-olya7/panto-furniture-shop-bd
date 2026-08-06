// ==========================================
// ОБЩАЯ ЛОГИКА ДЛЯ СТАТИЧЕСКИХ СТРАНИЦ
// ==========================================
import { loadPartials } from './loaders/loader.js';
import { openCart, updateCartBadge } from './cart.js';


// Делаем функции глобальными
window.openCart = openCart;

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Page Starting...');

    try {
        // Загружаем все части (Header, Footer, Cart Popup)
        await loadPartials();
        console.log('✅ All partials loaded');

        // Кнопка наверх
        const scrollBtn = document.getElementById('scrollTopBtn');
        if (scrollBtn) {
            window.addEventListener('scroll', () => {
                scrollBtn.classList.toggle('visible', window.scrollY > 400);
            });
            scrollBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        // Эффект шапки при скролле
        initHeaderScroll();

      

        // Открытие корзины по клику
        document.querySelector('.busket')?.addEventListener('click', function(e) {
            e.preventDefault();
            openCart();
        });

        // Обновляем бейдж корзины
        updateCartBadge();

        console.log('✅ Page Initialized Successfully');

    } catch (error) {
        console.error('❌ Critical Error:', error);
    }
});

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