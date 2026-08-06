// ==========================================
// УПРАВЛЕНИЕ ОТЗЫВАМИ
// ==========================================

let reviews = [];

// ==========================================
// ЗАГРУЗКА ОТЗЫВОВ
// ==========================================
export async function loadReviews() {
    try {
        const adminUser = JSON.parse(localStorage.getItem('adminUser'));
        const response = await fetch('/api/admin/reviews', {
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) throw new Error('Failed to load reviews');

        const data = await response.json();
        reviews = data.reviews || [];
        renderReviews();
    } catch (error) {
        console.error('Error loading reviews:', error);
        document.getElementById('reviewsGrid').innerHTML = `
            <div class="error-message">Failed to load reviews. Please try again.</div>
        `;
    }
}

// ==========================================
// РЕНДЕР ОТЗЫВОВ
// ==========================================
function renderReviews() {
    const container = document.getElementById('reviewsGrid');

    if (!container) return;

    if (reviews.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No reviews yet.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = reviews.map(review => `
        <div class="review-row" data-id="${review.id}">
            <div class="review-cell review-id">#${review.id}</div>
            <div class="review-cell review-user">
                <strong>${review.user_name}</strong>
                <span style="font-size:12px;color:#94a3b8;">${review.user_role || 'Customer'}</span>
            </div>
            <div class="review-cell review-rating">
                ${renderStars(review.rating || 5)}
            </div>
            <div class="review-cell review-text">
                ${review.text ? review.text.substring(0, 60) + (review.text.length > 60 ? '...' : '') : 'No text'}
            </div>
            <div class="review-cell review-product">
                ${review.product_id ? `#${review.product_id}` : 'General'}
            </div>
            <div class="review-cell review-date">
                ${new Date(review.created_at).toLocaleDateString()}
            </div>
            <div class="review-cell review-actions">
                <button class="btn-delete" onclick="window.deleteReview(${review.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

// ==========================================
// ЗВЕЗДЫ ДЛЯ ОТЗЫВОВ
// ==========================================
function renderStars(rating) {
    let html = '';
    for (let i = 0; i < 5; i++) {
        if (i < rating) {
            html += `<span style="color:#f59e0b;font-size:16px;">★</span>`;
        } else {
            html += `<span style="color:#e2e8f0;font-size:16px;">★</span>`;
        }
    }
    return html;
}

// ==========================================
// УДАЛЕНИЕ ОТЗЫВА
// ==========================================
window.deleteReview = async function(id) {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
        const adminUser = JSON.parse(localStorage.getItem('adminUser'));
        const response = await fetch(`/api/admin/reviews/${id}`, {
            method: 'DELETE',
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) throw new Error('Failed to delete review');

        alert('Review deleted successfully!');
        await loadReviews();
    } catch (error) {
        console.error('Error deleting review:', error);
        alert('Failed to delete review. Please try again.');
    }
};

// Делаем функции глобальными
window.loadReviews = loadReviews;