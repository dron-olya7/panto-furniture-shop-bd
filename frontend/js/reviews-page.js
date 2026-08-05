// ==========================================
// СТРАНИЦА ОТЗЫВОВ - ВСЕ ОТЗЫВЫ
// ==========================================
import { loadPartials } from './loaders/loader.js';
import { loadAllReviews } from './loaders/reviews-loader.js';
import { initReviewModal } from './components/modals.js';
import { handleFormSubmit } from './forms/form-handler.js';
import { api } from './utils/api.js';
import { openCart, updateCartBadge } from './cart.js';

// Делаем функции глобальными
window.openCart = openCart;

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Reviews Page Starting...');

    try {
        // Загружаем все части (Header, Footer, Cart Popup)
        await loadPartials();
        console.log('✅ All partials loaded');

        // Инициализируем модалку отзыва
        const reviewModal = initReviewModal();
        console.log('✅ Review modal initialized');

        // Загружаем все отзывы
        await loadAllReviews();
        console.log('✅ All reviews loaded');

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

        // Обработка формы отзыва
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
                await loadAllReviews();
            });
        }

        // Открытие корзины по клику
        document.querySelector('.busket')?.addEventListener('click', function(e) {
            e.preventDefault();
            openCart();
        });

        // Обновляем бейдж корзины
        updateCartBadge();

        console.log('✅ Reviews Page Initialized Successfully');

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