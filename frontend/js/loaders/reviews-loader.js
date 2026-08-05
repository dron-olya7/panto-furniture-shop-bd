// ==========================================
// РАНДОМНЫЙ ФОН ДЛЯ КАРТОЧЕК ОТЗЫВОВ
// ==========================================
const reviewBackgrounds = [
    'image/review/review-1.png',
    'image/review/review-2.png',
    'image/review/review-3.png'
];

function getRandomBackground() {
    return reviewBackgrounds[Math.floor(Math.random() * reviewBackgrounds.length)];
}

// ==========================================
// ПОЛУЧЕНИЕ ИНИЦИАЛОВ
// ==========================================
function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

// ==========================================
// ФУНКЦИЯ ДЛЯ АВАТАРКИ
// ==========================================
export function getAvatarHTML(userName, photoPath) {
    if (photoPath && photoPath !== 'image/review/rev-peop-default.png') {
        return `<img src="${photoPath}" alt="${userName}">`;
    }
    
    const initials = getInitials(userName);
    return `<div class="avatar-placeholder">${initials}</div>`;
}

// ==========================================
// ЗВЕЗДЫ - КРАСИВЫЕ SVG (ОРАНЖЕВЫЕ)
// ==========================================
function renderStars(rating) {
    const fullStar = `<svg width="16" height="15" viewBox="0 0 16 15" fill="none"><path d="M12.124 9.00231C11.9267 9.19348 11.8361 9.46995 11.881 9.74108L12.5581 13.4882C12.6152 13.8058 12.4812 14.1272 12.2154 14.3108C11.9549 14.5012 11.6084 14.524 11.3243 14.3717L7.95111 12.6124C7.83382 12.5499 7.70359 12.5164 7.57031 12.5126H7.36391C7.29232 12.5233 7.22225 12.5461 7.15828 12.5812L3.78435 14.3489C3.61755 14.4326 3.42867 14.4623 3.2436 14.4326C2.79273 14.3473 2.49189 13.9178 2.56577 13.4646L3.2436 9.71747C3.28854 9.44405 3.19791 9.16606 3.00065 8.97185L0.250475 6.30619C0.0204689 6.08303 -0.0595002 5.74792 0.045602 5.44556C0.147658 5.14396 0.408128 4.92385 0.722673 4.87435L4.50787 4.32522C4.79576 4.29552 5.04862 4.12035 5.17809 3.8614L6.84602 0.441738C6.88562 0.365576 6.93665 0.295507 6.99834 0.236101L7.06688 0.182788C7.10268 0.143184 7.14381 0.110434 7.1895 0.0837779L7.27252 0.0533132L7.40199 0H7.72263C8.009 0.0297031 8.26109 0.201067 8.39285 0.45697L10.0829 3.8614C10.2047 4.11045 10.4416 4.28333 10.715 4.32522L14.5002 4.87435C14.8201 4.92005 15.0874 5.14091 15.1933 5.44556C15.293 5.75097 15.207 6.08608 14.9724 6.30619L12.124 9.00231Z" fill="#F6973F"/></svg>`;
    
    const emptyStar = `<svg width="16" height="15" viewBox="0 0 16 15" fill="none"><path opacity="0.2" d="M12.124 9.00231C11.9267 9.19348 11.8361 9.46995 11.881 9.74108L12.5581 13.4882C12.6152 13.8058 12.4812 14.1272 12.2154 14.3108C11.9549 14.5012 11.6084 14.524 11.3243 14.3717L7.95111 12.6124C7.83382 12.5499 7.70359 12.5164 7.57031 12.5126H7.36391C7.29232 12.5233 7.22225 12.5461 7.15828 12.5812L3.78435 14.3489C3.61755 14.4326 3.42867 14.4623 3.2436 14.4326C2.79273 14.3473 2.49189 13.9178 2.56577 13.4646L3.2436 9.71747C3.28854 9.44405 3.19791 9.16606 3.00065 8.97185L0.250475 6.30619C0.0204689 6.08303 -0.0595002 5.74792 0.045602 5.44556C0.147658 5.14396 0.408128 4.92385 0.722673 4.87435L4.50787 4.32522C4.79576 4.29552 5.04862 4.12035 5.17809 3.8614L6.84602 0.441738C6.88562 0.365576 6.93665 0.295507 6.99834 0.236101L7.06688 0.182788C7.10268 0.143184 7.14381 0.110434 7.1895 0.0837779L7.27252 0.0533132L7.40199 0H7.72263C8.009 0.0297031 8.26109 0.201067 8.39285 0.45697L10.0829 3.8614C10.2047 4.11045 10.4416 4.28333 10.715 4.32522L14.5002 4.87435C14.8201 4.92005 15.0874 5.14091 15.1933 5.44556C15.293 5.75097 15.207 6.08608 14.9724 6.30619L12.124 9.00231Z" fill="#F6973F"/></svg>`;
    
    let html = '';
    for (let i = 0; i < 5; i++) {
        html += i < rating ? fullStar : emptyStar;
    }
    return html;
}

// ==========================================
// ГЛАВНАЯ — СЛАЙДЕР
// ==========================================
export async function loadReviewsForPage() {
    try {
        const res = await fetch('/api/reviews');
        const data = await res.json();
        const reviews = data.reviews || [];
        
        const track = document.querySelector('.testimonials-track');
        if (!track) {
            console.log('ℹ️ Testimonials track not found');
            return;
        }
        
        const recent = reviews.slice(0, 6);
        
        track.innerHTML = recent.map(r => {
            const photo = r.photo || 'image/review/rev-peop-default.png';
            const avatarHTML = getAvatarHTML(r.user_name, photo);
            const bgImage = getRandomBackground();
            
            return `
                <div class="testimonial-slide">
                    <div class="testimonial-card" style="background-image: url('${bgImage}');">
                        <div class="testimonial-card-info">
                            <div class="testimonial-card-info__img">
                                ${avatarHTML}
                            </div>
                            <div class="testimonial-card-info-name">
                                <h4>${r.user_name || 'Anonymous'}</h4>
                                <p>${r.user_role || 'Customer'}</p>
                            </div>
                            <p class="testimonial-text">"${r.text ? r.text.substring(0, 100) + '...' : ''}"</p>
                            <div class="review-stars">${renderStars(r.rating || 5)}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        setTimeout(() => {
            const slider = document.querySelector('.testimonials-slider');
            if (slider) {
                const slides = slider.querySelectorAll('.testimonial-slide');
                const prev = slider.querySelector('.prev');
                const next = slider.querySelector('.next');
                if (slides.length > 0) {
                    initTestimonialsSliderWithLoop(slider, slides, prev, next);
                    console.log(`✅ Reviews slider initialized with ${slides.length} slides`);
                }
            }
        }, 100);
        
    } catch (e) {
        console.error('❌ Error loading reviews:', e);
    }
}

// ==========================================
// СЛАЙДЕР С ЦИКЛИЧЕСКОЙ ПРОКРУТКОЙ
// ==========================================
function initTestimonialsSliderWithLoop(slider, slides, prevBtn, nextBtn) {
    let currentIndex = 0;
    const gap = 30;
    let slidesPerView = getSlidesPerView();
    const totalSlides = slides.length;
    
    function getSlidesPerView() {
        const w = window.innerWidth;
        if (w > 1200) return 3;
        if (w > 700) return 2;
        return 1;
    }
    
    function getMaxIndex() {
        return Math.max(0, totalSlides - slidesPerView);
    }
    
    function updateSlider() {
        slidesPerView = getSlidesPerView();
        const maxIndex = getMaxIndex();
        
        if (currentIndex > maxIndex) currentIndex = 0;
        if (currentIndex < 0) currentIndex = maxIndex;
        
        if (totalSlides <= slidesPerView) {
            if (prevBtn) prevBtn.classList.add('hidden');
            if (nextBtn) nextBtn.classList.add('hidden');
            slider.querySelector('.testimonials-track').style.transform = 'translateX(0)';
            return;
        } else {
            if (prevBtn) prevBtn.classList.remove('hidden');
            if (nextBtn) nextBtn.classList.remove('hidden');
        }
        
        const track = slider.querySelector('.testimonials-track');
        const slideWidth = slides[0]?.offsetWidth || 300;
        const offset = -(currentIndex * (slideWidth + gap));
        track.style.transform = `translateX(${offset}px)`;
        track.style.transition = 'transform 0.5s ease-in-out';
    }
    
    if (prevBtn) {
        prevBtn.onclick = () => {
            const maxIndex = getMaxIndex();
            currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
            updateSlider();
        };
    }
    
    if (nextBtn) {
        nextBtn.onclick = () => {
            const maxIndex = getMaxIndex();
            currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
            updateSlider();
        };
    }
    
    let autoplayTimer;
    function startAutoplay() {
        stopAutoplay();
        autoplayTimer = setInterval(() => {
            const maxIndex = getMaxIndex();
            currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
            updateSlider();
        }, 4000);
    }
    
    function stopAutoplay() {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }
    
    if (slider) {
        slider.addEventListener('mouseenter', stopAutoplay);
        slider.addEventListener('mouseleave', startAutoplay);
    }
    
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            slidesPerView = getSlidesPerView();
            const maxIndex = getMaxIndex();
            if (currentIndex > maxIndex) currentIndex = maxIndex;
            updateSlider();
        }, 200);
    });
    
    setTimeout(updateSlider, 50);
    startAutoplay();
}

// ==========================================
// ВСЕ ОТЗЫВЫ (плитка)
// ==========================================
export async function loadAllReviews() {
    try {
        const res = await fetch('/api/reviews');
        const data = await res.json();
        const reviews = data.reviews || [];
        
        const grid = document.querySelector('.reviews-grid');
        if (!grid) return;
        
        grid.innerHTML = reviews.map(r => {
            const photo = r.photo || 'image/review/rev-peop-default.png';
            const avatarHTML = getAvatarHTML(r.user_name, photo);
            const bgImage = getRandomBackground();
            
            return `
                <div class="review-item">
                    <div class="testimonial-card" style="background-image: url('${bgImage}');">
                        <div class="testimonial-card-info">
                            <div class="testimonial-card-info__img">
                                ${avatarHTML}
                            </div>
                            <div class="testimonial-card-info-name">
                                <h4>${r.user_name || 'Anonymous'}</h4>
                                <p>${r.user_role || 'Customer'}</p>
                            </div>
                            <p class="testimonial-text" style="display:block;">"${r.text || ''}"</p>
                            <div class="review-stars">${renderStars(r.rating || 5)}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
    } catch (e) {
        console.error('❌ Error loading all reviews:', e);
    }
}