// ==========================================
// ТАБЫ В PRODUCTS
// ==========================================
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;

        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById(tabId).classList.add('active');
    });
});

// ==========================================
// УНИВЕРСАЛЬНЫЙ СЛАЙДЕР
// ==========================================
class UniversalSlider {
    constructor(options) {
        this.container = options.container;
        this.track = options.track;
        this.slides = options.slides;
        this.prevBtn = options.prevBtn;
        this.nextBtn = options.nextBtn;
        this.gap = options.gap || 0;
        this.breakpoints = options.breakpoints || {
            1200: 4,
            992: 3,
            768: 2,
            576: 1
        };
        this.defaultSlides = options.defaultSlides || 1;

        this.currentIndex = 0;
        this.totalSlides = this.slides.length;
        this.slidesPerView = this.getSlidesPerView();

        this.init();
    }

    getSlidesPerView() {
        const width = window.innerWidth;
        const breakpoints = Object.keys(this.breakpoints).map(Number).sort((a, b) => b - a);

        for (let bp of breakpoints) {
            if (width > bp) {
                return this.breakpoints[bp];
            }
        }
        return this.defaultSlides;
    }

    setSlideWidths() {
        const slideWidth = 100 / this.slidesPerView;
        this.slides.forEach(slide => {
            slide.style.flex = `0 0 ${slideWidth}%`;
            slide.style.maxWidth = `${slideWidth}%`;
        });
    }

    updateButtons() {
        const maxIndex = Math.max(0, this.totalSlides - this.slidesPerView);
        const show = this.totalSlides > this.slidesPerView;

        if (this.prevBtn) {
            this.prevBtn.classList.toggle('hidden', !show);
        }
        if (this.nextBtn) {
            this.nextBtn.classList.toggle('hidden', !show);
        }

        return maxIndex;
    }

    update() {
        this.slidesPerView = this.getSlidesPerView();
        this.setSlideWidths();

        const maxIndex = this.updateButtons();
        if (this.currentIndex > maxIndex) {
            this.currentIndex = 0;
        }

        if (this.totalSlides <= this.slidesPerView) {
            this.track.style.transform = 'translateX(0)';
            return;
        }

        const slideWidth = 100 / this.slidesPerView;
        const offset = -(this.currentIndex * slideWidth);
        this.track.style.transform = `translateX(${offset}%)`;
    }

    goTo(index) {
        const maxIndex = Math.max(0, this.totalSlides - this.slidesPerView);
        if (index < 0) index = 0;
        if (index > maxIndex) index = maxIndex;
        this.currentIndex = index;
        this.update();
    }

    next() {
        const maxIndex = Math.max(0, this.totalSlides - this.slidesPerView);
        this.goTo(this.currentIndex < maxIndex ? this.currentIndex + 1 : 0);
    }

    prev() {
        const maxIndex = Math.max(0, this.totalSlides - this.slidesPerView);
        this.goTo(this.currentIndex > 0 ? this.currentIndex - 1 : maxIndex);
    }

    init() {
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                this.currentIndex = 0;
                this.update();
            }, 200);
        });

        this.update();
    }
}

// ==========================================
// ЗАПУСК ВСЕХ СЛАЙДЕРОВ ПРОДУКТОВ
// ==========================================
document.addEventListener('DOMContentLoaded', function () {
    const productSliders = document.querySelectorAll('.slider');

    if (productSliders.length > 0) {
        productSliders.forEach((slider) => {
            new UniversalSlider({
                container: slider,
                track: slider.querySelector('.slider-track'),
                slides: slider.querySelectorAll('.slide'),
                prevBtn: slider.querySelector('.prev'),
                nextBtn: slider.querySelector('.next'),
                breakpoints: {
                    1200: 4,
                    992: 3,
                    768: 2,
                    576: 1
                },
                defaultSlides: 1
            });
        });
        console.log(`✅ Запущено ${productSliders.length} слайдеров продуктов`);
    }
});

// ==========================================
// СЛАЙДЕР ОТЗЫВОВ
// ==========================================
document.addEventListener('DOMContentLoaded', function () {
    const track = document.querySelector('.testimonials-track');
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.querySelector('.testimonials-btn.prev');
    const nextBtn = document.querySelector('.testimonials-btn.next');

    if (!track || slides.length === 0) {
        console.log('❌ Слайдер отзывов не найден');
        return;
    }

    console.log(`✅ Найдено ${slides.length} отзывов`);

    let currentIndex = 0;
    let slidesPerView = 3;
    const gap = 30;

    function getSlidesPerView() {
        const width = window.innerWidth;
        if (width > 1200) return 3;
        if (width > 700) return 2;
        return 1;
    }

    function updateSlider() {
        slidesPerView = getSlidesPerView();
        const maxIndex = Math.max(0, slides.length - slidesPerView);

        if (currentIndex > maxIndex) {
            currentIndex = maxIndex;
        }

        if (slides.length <= slidesPerView) {
            if (prevBtn) prevBtn.classList.add('hidden');
            if (nextBtn) nextBtn.classList.add('hidden');
            track.style.transform = 'translateX(0)';
            return;
        } else {
            if (prevBtn) prevBtn.classList.remove('hidden');
            if (nextBtn) nextBtn.classList.remove('hidden');
        }

        const slideWidth = slides[0].offsetWidth;
        const offset = -(currentIndex * (slideWidth + gap));
        track.style.transform = `translateX(${offset}px)`;
    }

    function nextSlide() {
        slidesPerView = getSlidesPerView();
        const maxIndex = Math.max(0, slides.length - slidesPerView);
        currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
        updateSlider();
    }

    function prevSlide() {
        slidesPerView = getSlidesPerView();
        const maxIndex = Math.max(0, slides.length - slidesPerView);
        currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
        updateSlider();
    }

    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);

    let resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            currentIndex = 0;
            updateSlider();
        }, 200);
    });

    setTimeout(updateSlider, 100);
    console.log('✅ Слайдер отзывов работает!');
});

// ==========================================
// КНОПКА СКРОЛЛА НАВЕРХ
// ==========================================
const scrollBtn = document.getElementById('scrollTopBtn');

if (scrollBtn) {
    window.addEventListener('scroll', function () {
        if (window.scrollY > 400) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    });

    scrollBtn.addEventListener('click', function () {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ==========================================
// READ MORE
// ==========================================
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.read-more-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();

            const parent = this.closest('.choose-card, .provide-info, .materials-info');
            if (!parent) return;

            const target = parent.querySelector('.card-text-full');
            if (!target) return;

            const isOpen = target.classList.contains('open');

            document.querySelectorAll('.card-text-full.open').forEach(el => {
                if (el !== target) {
                    el.classList.remove('open');
                    const siblingBtn = el.closest('.choose-card, .provide-info, .materials-info')
                        ?.querySelector('.read-more-btn');
                    if (siblingBtn) {
                        siblingBtn.classList.remove('active');
                        siblingBtn.innerHTML = 'More Info <svg width="48" height="24" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 12.4002H42M36.6 17.8002C38.0324 15.1736 42 12.4002 42 12.4002C42 12.4002 37.5119 9.44867 36.6 7.00024" stroke="#E58411" stroke-linecap="square"/></svg>';
                    }
                }
            });

            target.classList.toggle('open');
            this.classList.toggle('active');

            if (isOpen) {
                this.innerHTML = 'More Info <svg width="48" height="24" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 12.4002H42M36.6 17.8002C38.0324 15.1736 42 12.4002 42 12.4002C42 12.4002 37.5119 9.44867 36.6 7.00024" stroke="#E58411" stroke-linecap="square"/></svg>';
            } else {
                this.innerHTML = 'Less Info <svg width="48" height="24" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 12.4002H42M36.6 17.8002C38.0324 15.1736 42 12.4002 42 12.4002C42 12.4002 37.5119 9.44867 36.6 7.00024" stroke="#E58411" stroke-linecap="square"/></svg>';
            }
        });
    });
});

// ==========================================
// COLOR BUTTONS (HOTSPOTS)
// ==========================================
document.addEventListener('DOMContentLoaded', function () {
    const colorButtons = document.querySelectorAll('.color-btn');

    colorButtons.forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();

            const tooltip = this.closest('.tooltip');
            if (!tooltip) return;

            tooltip.querySelectorAll('.color-btn').forEach(b => {
                b.classList.remove('active');
            });

            this.classList.add('active');
        });
    });
});

// ==========================================
// ФОРМА ОТЗЫВА
// ==========================================
window.openReviewForm = function() {
    const overlay = document.getElementById('reviewOverlay');
    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

window.closeReviewForm = function() {
    const overlay = document.getElementById('reviewOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
};

window.setStar = function(value) {
    const stars = document.querySelectorAll('.stars span');
    stars.forEach((star, index) => {
        star.classList.toggle('active', index < value);
    });
    window.currentRating = value;
};

window.previewPhoto = function(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('photoPreview');
    const placeholder = document.getElementById('photoPlaceholder');
    const previewImg = document.getElementById('previewImage');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImg.src = e.target.result;
            preview.style.display = 'block';
            placeholder.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }
};

document.addEventListener('DOMContentLoaded', function() {
    const overlay = document.getElementById('reviewOverlay');
    if (overlay) {
        overlay.addEventListener('click', function(e) {
            if (e.target === this) {
                window.closeReviewForm();
            }
        });
    }

    const stars = document.querySelectorAll('.stars span');
    let currentRating = 0;

    stars.forEach((star, index) => {
        const value = index + 1;
        
        star.addEventListener('click', function() {
            currentRating = value;
            window.setStar(value);
        });

        star.addEventListener('mouseenter', function() {
            window.setStar(value);
        });

        star.addEventListener('mouseleave', function() {
            window.setStar(currentRating);
        });
    });

    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        reviewForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('reviewName').value;
            const role = document.getElementById('reviewRole').value;
            const text = document.getElementById('reviewText').value;
            const photo = document.getElementById('photoInput').files[0];
            
            const newReview = {
                name: name,
                role: role,
                text: text,
                rating: window.currentRating || 5,
                photo: photo ? URL.createObjectURL(photo) : null
            };
            
            console.log('Новый отзыв:', newReview);
            
            alert('Thank you for your review! 🎉');
            window.closeReviewForm();
            this.reset();
            
            document.getElementById('photoPreview').style.display = 'none';
            document.getElementById('photoPlaceholder').style.display = 'flex';
            document.getElementById('previewImage').src = '';
            
            document.querySelectorAll('.stars span').forEach(star => star.classList.remove('active'));
            window.currentRating = 0;
        });
    }
});

// ==========================================
// ЗАГРУЗКА ТОВАРОВ ИЗ API
// ==========================================
async function loadProducts() {
  try {
    const response = await fetch('/api/products?limit=8');
    const data = await response.json();
    console.log('📦 Products loaded:', data.products);
    return data;
  } catch (error) {
    console.error('Error loading products:', error);
    return { products: [] };
  }
}

async function loadReviews(productId = null) {
  try {
    const url = productId ? `/api/reviews?productId=${productId}` : '/api/reviews';
    const response = await fetch(url);
    const data = await response.json();
    console.log('💬 Reviews loaded:', data);
    return data;
  } catch (error) {
    console.error('Error loading reviews:', error);
    return { reviews: [] };
  }
}

async function submitReview(data) {
  try {
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    console.error('Error submitting review:', error);
    throw error;
  }
}

async function submitOrder(data) {
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    console.error('Error submitting order:', error);
    throw error;
  }
}

// ==========================================
// ИНИЦИАЛИЗАЦИЯ
// ==========================================
document.addEventListener('DOMContentLoaded', async function() {
  if (document.querySelector('.products-grid') || document.querySelector('.slider-track')) {
    const data = await loadProducts();
    renderProducts(data.products);
  }

  if (document.querySelector('.product-detail-grid')) {
    const productId = getProductIdFromUrl();
    if (productId) {
      const data = await fetch(`/api/products/${productId}`).then(r => r.json());
      renderProductDetail(data);
    }
  }

  if (document.querySelector('.reviews-grid')) {
    const data = await loadReviews();
    renderAllReviews(data.reviews);
  }
});

function renderProducts(products) {
  console.log('🖼️ Rendering products:', products);
}

function renderProductDetail(data) {
  console.log('📄 Product detail:', data);
}

function renderAllReviews(reviews) {
  console.log('📝 All reviews:', reviews);
}

function getProductIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}