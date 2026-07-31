import { initProductSliders, initTestimonialsSlider } from './components/slider.js';
import { initReviewModal } from './components/modals.js';
import { handleFormSubmit } from './utils/form-handler.js';
import { api } from './api.js';
import { loadProductsForPage } from './product-loader.js'; // Предполагаем, что ты экспортируешь функцию оттуда
import { loadReviewsForPage } from './reviews-loader.js';   // Аналогично для отзывов

document.addEventListener('DOMContentLoaded', () => {
    // 1. Инициализация UI компонентов
    initProductSliders();
    initTestimonialsSlider(); // Ошибки в консоли больше не будет
    
    const reviewModal = initReviewModal();

    // 2. Табы (можно оставить тут или вынести в компонент)
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // 3. Кнопка наверх
    const scrollBtn = document.getElementById('scrollTopBtn');
    if (scrollBtn) {
        window.addEventListener('scroll', () => {
            scrollBtn.classList.toggle('visible', window.scrollY > 400);
        });
        scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // 4. Read More
    document.querySelectorAll('.read-more-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const parent = btn.closest('.choose-card, .provide-info, .materials-info');
            const target = parent?.querySelector('.card-text-full');
            if (!target) return;

            const isOpen = target.classList.contains('open');
            // Закрываем другие (упрощенно)
            document.querySelectorAll('.card-text-full.open').forEach(el => {
                el.classList.remove('open');
                const otherBtn = el.closest('.choose-card')?.querySelector('.read-more-btn');
                if (otherBtn) {
                    otherBtn.classList.remove('active');
                    otherBtn.innerHTML = 'More Info <svg>...</svg>'; // Верни свой SVG
                }
            });

            target.classList.toggle('open');
            btn.classList.toggle('active');
            btn.innerHTML = isOpen 
                ? 'More Info <svg>...</svg>' 
                : 'Less Info <svg>...</svg>';
        });
    });

    // 5. Обработка форм
    // Форма отзыва
    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        handleFormSubmit('reviewForm', async (data) => {
            // Добавляем рейтинг из модалки
            const rating = reviewModal.getRating();
            if (!rating) throw new Error('Выберите оценку (звезды)');
            
            await api.createReview({
                user_name: data.user_name,
                user_role: data.user_role,
                text: data.text,
                rating: rating,
                product_id: data.product_id // Если есть скрытое поле
            });
            
            alert('Спасибо за отзыв! 🎉');
            window.closeReviewForm();
            reviewModal.resetRating();
            // Тут можно вызвать перерисовку отзывов: loadReviewsForPage();
        });
    }

    // Форма заказа (если есть на странице)
    const orderForm = document.getElementById('orderForm'); // Проверь ID своей формы
    if (orderForm) {
        handleFormSubmit('orderForm', async (data) => {
            // Тут нужно собрать корзину, например, из localStorage
            const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
            if (cartItems.length === 0) throw new Error('Корзина пуста');

            await api.createOrder({
                items: cartItems,
                total: data.total || 0, // Посчитай сумму
                customer_name: data.customer_name,
                customer_email: data.customer_email,
                customer_phone: data.customer_phone
            });

            alert('Заказ оформлен! Менеджер свяжется с вами.');
            localStorage.removeItem('cart');
        });
    }

    // 6. Загрузка данных (делегирование лоадерам)
    // Вызови функции из product-loader.js и reviews-loader.js, если они нужны здесь
    // Например:
    // if (document.querySelector('.products-grid')) loadProductsForPage();
});