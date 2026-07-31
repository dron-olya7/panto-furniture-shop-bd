// ==========================================
// ИМПОРТЫ МОДУЛЕЙ
// ==========================================
import { loadPartials } from './loaders/loader.js';       // Загрузка header/footer
import { initProductSliders, initTestimonialsSlider } from './components/slider.js';
import { initReviewModal } from './components/modals.js';
import { handleFormSubmit } from './forms/form-handler.js';
import { api } from './api.js';
import { loadProductsForPage } from './loaders/products-loader.js'; // Исправлено имя (было product-loader)
import { loadReviewsForPage } from './loaders/reviews-loader.js';

// ==========================================
// ТОЧКА ВХОДА
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 App Starting...');

    try {
        // 0. ЗАГРУЗКА ЧАСТЕЙ СТРАНИЦЫ (Header/Footer)
        // Ждем завершения, чтобы контент не прыгал
        await loadPartials();
        console.log('✅ Header & Footer loaded');

        // 1. ИНИЦИАЛИЗАЦИЯ UI КОМПОНЕНТОВ
        initProductSliders();
        initTestimonialsSlider();
        
        const reviewModal = initReviewModal();
        console.log('✅ UI Components initialized');

        // 2. ТАБЫ
        const tabBtns = document.querySelectorAll('.tab-btn');
        if (tabBtns.length > 0) {
            tabBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const tabId = btn.dataset.tab;
                    
                    // Сброс активных классов
                    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
                    
                    // Активация выбранного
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

        // 4. READ MORE (Раскрытие текста)
        const readMoreBtns = document.querySelectorAll('.read-more-btn');
        readMoreBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const parent = btn.closest('.choose-card, .provide-info, .materials-info');
                const target = parent?.querySelector('.card-text-full');
                if (!target) return;

                const isOpen = target.classList.contains('open');
                
                // Закрываем остальные
                document.querySelectorAll('.card-text-full.open').forEach(el => {
                    el.classList.remove('open');
                    const otherBtn = el.closest('.choose-card')?.querySelector('.read-more-btn') || 
                                     el.closest('.provide-info')?.querySelector('.read-more-btn') ||
                                     el.closest('.materials-info')?.querySelector('.read-more-btn');
                    if (otherBtn) {
                        otherBtn.classList.remove('active');
                        otherBtn.innerHTML = getMoreInfoHTML();
                    }
                });

                // Переключаем текущий
                target.classList.toggle('open');
                btn.classList.toggle('active');
                btn.innerHTML = isOpen ? getMoreInfoHTML() : getLessInfoHTML();
            });
        });

        // 5. ОБРАБОТКА ФОРМ
        
        // Форма отзыва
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
                // Перезагружаем отзывы, если нужно
                if (document.querySelector('.testimonials-track')) loadReviewsForPage();
            });
        }

        // Форма заказа
        const orderForm = document.getElementById('orderForm');
        if (orderForm) {
            handleFormSubmit('orderForm', async (data) => {
                const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
                if (cartItems.length === 0) throw new Error('Корзина пуста');

                // Здесь можно добавить расчет total, если он не передается из формы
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
            });
        }

        // 6. ЗАГРУЗКА ДАННЫХ (Товары и Отзывы)
        if (document.querySelector('.tab-pane')) {
            await loadProductsForPage();
        }
        
        if (document.querySelector('.testimonials-track')) {
            await loadReviewsForPage();
        }

        console.log('✅ App Initialized Successfully');

    } catch (error) {
        console.error('❌ Critical Error during initialization:', error);
    }
});

// ==========================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ДЛЯ SVG
// ==========================================
function getMoreInfoHTML() {
    return 'More Info <svg width="48" height="24" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 12.4002H42M36.6 17.8002C38.0324 15.1736 42 12.4002 42 12.4002C42 12.4002 37.5119 9.44867 36.6 7.00024" stroke="#E58411" stroke-linecap="square"/></svg>';
}

function getLessInfoHTML() {
    return 'Less Info <svg width="48" height="24" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 12.4002H42M36.6 17.8002C38.0324 15.1736 42 12.4002 42 12.4002C42 12.4002 37.5119 9.44867 36.6 7.00024" stroke="#E58411" stroke-linecap="square"/></svg>';
}