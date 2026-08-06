// ==========================================
// ИМПОРТЫ МОДУЛЕЙ
// ==========================================
import { loadPartials } from './loaders/loader.js';
import { initProductSliders, initTestimonialsSlider } from './components/slider.js';
import { initReviewModal } from './components/modals.js';
import { handleFormSubmit } from './forms/form-handler.js';
import { api } from './utils/api.js';
import { loadProductsForPage } from './loaders/products-loader.js';
import { loadReviewsForPage } from './loaders/reviews-loader.js';
import { initSearchWithSuggestions } from './search.js';
import { openCart, addToCart, updateCartBadge } from './cart.js';
import { initUserMenu } from './user-menu.js';

// ==========================================
// ТОЧКА ВХОДА
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 App Starting...');

    try {
        // 0. ЗАГРУЗКА ВСЕХ ЧАСТЕЙ СТРАНИЦЫ
        await loadPartials();
        console.log('✅ All partials loaded');

        // 1. ИНИЦИАЛИЗАЦИЯ UI КОМПОНЕНТОВ
        initProductSliders();
        initTestimonialsSlider();
        initUserMenu();

        const reviewModal = initReviewModal();
        console.log('✅ UI Components initialized');

        // 2. ТАБЫ
        const tabBtns = document.querySelectorAll('.tab-btn');
        if (tabBtns.length > 0) {
            tabBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const tabId = btn.dataset.tab;

                    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

                    btn.classList.add('active');
                    const targetPane = document.getElementById(tabId);
                    if (targetPane) targetPane.classList.add('active');
                });
            });
            console.log('✅ Tabs initialized');
        }

        // 3. КНОПКА НАВЕРХ
        const scrollBtn = document.getElementById('scrollTopBtn');
        if (scrollBtn) {
            window.addEventListener('scroll', () => {
                scrollBtn.classList.toggle('visible', window.scrollY > 400);
            });
            scrollBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        // 4. READ MORE
        initReadMore();

        // 5. ЭФФЕКТ ШАПКИ ПРИ СКРОЛЛЕ
        initHeaderScroll();

        // 6. ПОИСК НА ГЛАВНОЙ 
        initSearchWithSuggestions();

        initUserMenu();

        // 7. ОБРАБОТКА ФОРМ
        const reviewForm = document.getElementById('reviewForm');
        if (reviewForm && reviewModal) {
            handleFormSubmit('reviewForm', async (data) => {
                const rating = reviewModal.getRating();
                if (!rating) throw new Error('Выберите оценку (звезды)');

                await api.createReview({
                    user_name: data.user_name,
                    user_role: data.user_role,
                    text: data.text,
                    rating: rating,
                    product_id: data.product_id || null
                });

                alert('Спасибо за отзыв! 🎉');
                window.closeReviewForm();
                reviewModal.resetRating();
                if (document.querySelector('.testimonials-track')) loadReviewsForPage();
            });
        }

        const orderForm = document.getElementById('orderForm');
        if (orderForm) {
            handleFormSubmit('orderForm', async (data) => {
                const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
                if (cartItems.length === 0) throw new Error('Корзина пуста');

                const total = data.total || cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

                await api.createOrder({
                    items: cartItems,
                    total: total,
                    customer_name: data.customer_name,
                    customer_email: data.customer_email,
                    customer_phone: data.customer_phone
                });

                alert('Заказ оформлен! Менеджер свяжется с вами.');
                localStorage.removeItem('cart');
                orderForm.reset();
                updateCartBadge();
            });
        }

        // 8. ЗАГРУЗКА ДАННЫХ
        if (document.querySelector('.tab-pane')) {
            await loadProductsForPage();
        }

        if (document.querySelector('.testimonials-track')) {
            await loadReviewsForPage();
        }

        // 9. ОТКРЫТИЕ КОРЗИНЫ ПО КЛИКУ
        document.querySelector('.busket')?.addEventListener('click', (e) => {
            e.preventDefault();
            openCart();
        });

        // Делаем функции глобальными для HTML onclick
        window.openCart = openCart;
        window.addToCart = addToCart;

        console.log('✅ App Initialized Successfully');

    } catch (error) {
        console.error('❌ Critical Error during initialization:', error);
    }
});

// ==========================================
// ФУНКЦИЯ ДЛЯ READ MORE
// ==========================================
function initReadMore() {
    const readMoreBtns = document.querySelectorAll('.read-more-btn');
    console.log(`🔍 Found ${readMoreBtns.length} read-more buttons`);

    readMoreBtns.forEach(btn => {
        btn.removeEventListener('click', handleReadMore);
        btn.addEventListener('click', handleReadMore);
    });
}

function handleReadMore(e) {
    e.preventDefault();
    const btn = e.currentTarget;
    const parent = btn.closest('.choose-card, .provide-info, .materials-info');
    const target = parent?.querySelector('.card-text-full');

    if (!target) {
        console.warn('⚠️ Target not found for button:', btn);
        return;
    }

    const isOpen = target.classList.contains('open');

    document.querySelectorAll('.card-text-full.open').forEach(el => {
        if (el !== target) {
            el.classList.remove('open');
            const otherBtn = el.closest('.choose-card, .provide-info, .materials-info')
                ?.querySelector('.read-more-btn');
            if (otherBtn) {
                otherBtn.classList.remove('active');
                otherBtn.innerHTML = getMoreInfoHTML();
            }
        }
    });

    target.classList.toggle('open');
    btn.classList.toggle('active');

    if (isOpen) {
        btn.innerHTML = getMoreInfoHTML();
    } else {
        btn.innerHTML = getLessInfoHTML();
    }
}

// ==========================================
// ЭФФЕКТ ШАПКИ ПРИ СКРОЛЛЕ
// ==========================================
function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) {
        console.warn('⚠️ Header not found for scroll effect');
        return;
    }

    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;

        if (currentScrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        if (currentScrollY > lastScrollY && currentScrollY > 100) {
            header.classList.add('hidden');
        } else {
            header.classList.remove('hidden');
        }

        lastScrollY = currentScrollY;
    });
}

// ==========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ДЛЯ SVG
// ==========================================
function getMoreInfoHTML() {
    return 'More Info <svg width="48" height="24" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 12.4002H42M36.6 17.8002C38.0324 15.1736 42 12.4002 42 12.4002C42 12.4002 37.5119 9.44867 36.6 7.00024" stroke="#E58411" stroke-linecap="square"/></svg>';
}

function getLessInfoHTML() {
    return 'Less Info <svg width="48" height="24" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 12.4002H42M36.6 17.8002C38.0324 15.1736 42 12.4002 42 12.4002C42 12.4002 37.5119 9.44867 36.6 7.00024" stroke="#E58411" stroke-linecap="square"/></svg>';
}