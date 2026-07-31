export class UniversalSlider {
    constructor(options) {
        this.container = options.container;
        this.track = options.track;
        this.slides = options.slides;
        this.prevBtn = options.prevBtn;
        this.nextBtn = options.nextBtn;
        this.gap = options.gap || 0;
        this.breakpoints = options.breakpoints || { 1200: 4, 992: 3, 768: 2, 576: 1 };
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
            if (width > bp) return this.breakpoints[bp];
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
        if (this.prevBtn) this.prevBtn.classList.toggle('hidden', !show);
        if (this.nextBtn) this.nextBtn.classList.toggle('hidden', !show);
        return maxIndex;
    }

    update() {
        this.slidesPerView = this.getSlidesPerView();
        this.setSlideWidths();
        const maxIndex = this.updateButtons();
        if (this.currentIndex > maxIndex) this.currentIndex = 0;

        if (this.totalSlides <= this.slidesPerView) {
            this.track.style.transform = 'translateX(0)';
            return;
        }
        const slideWidth = 100 / this.slidesPerView;
        this.track.style.transform = `translateX(-${this.currentIndex * slideWidth}%)`;
    }

    goTo(index) {
        const maxIndex = Math.max(0, this.totalSlides - this.slidesPerView);
        if (index < 0) index = 0;
        if (index > maxIndex) index = maxIndex;
        this.currentIndex = index;
        this.update();
    }

    next() { this.goTo(this.currentIndex < Math.max(0, this.totalSlides - this.slidesPerView) ? this.currentIndex + 1 : 0); }
    prev() { this.goTo(this.currentIndex > 0 ? this.currentIndex - 1 : Math.max(0, this.totalSlides - this.slidesPerView)); }

    init() {
        if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.prev());
        if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.next());
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => { this.currentIndex = 0; this.update(); }, 200);
        });
        this.update();
    }
}

// Инициализация всех продуктовых слайдеров
export function initProductSliders() {
    const sliders = document.querySelectorAll('.slider');
    if (sliders.length === 0) return;

    sliders.forEach(slider => {
        new UniversalSlider({
            container: slider,
            track: slider.querySelector('.slider-track'),
            slides: slider.querySelectorAll('.slide'),
            prevBtn: slider.querySelector('.prev'),
            nextBtn: slider.querySelector('.next'),
            breakpoints: { 1200: 4, 992: 3, 768: 2, 576: 1 }
        });
    });
    console.log(`✅ Запущено ${sliders.length} слайдеров продуктов`);
}

// Инициализация слайдера отзывов (исправленная версия)
export function initTestimonialsSlider() {
    const track = document.querySelector('.testimonials-track');
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.querySelector('.testimonials-btn.prev');
    const nextBtn = document.querySelector('.testimonials-btn.next');

    // ✅ ГЛАВНОЕ ИСПРАВЛЕНИЕ: Тихий выход, если элементов нет
    if (!track || slides.length === 0) {
        // Больше никакой ошибки в консоль, просто выходим
        return; 
    }

    let currentIndex = 0;
    let slidesPerView = 3;
    const gap = 30;

    const getSlidesPerView = () => {
        const w = window.innerWidth;
        if (w > 1200) return 3;
        if (w > 700) return 2;
        return 1;
    };

    const updateSlider = () => {
        slidesPerView = getSlidesPerView();
        const maxIndex = Math.max(0, slides.length - slidesPerView);
        if (currentIndex > maxIndex) currentIndex = maxIndex;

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
        track.style.transform = `translateX(-${currentIndex * (slideWidth + gap)}px)`;
    };

    if (prevBtn) prevBtn.addEventListener('click', () => {
        slidesPerView = getSlidesPerView();
        currentIndex = currentIndex > 0 ? currentIndex - 1 : Math.max(0, slides.length - slidesPerView);
        updateSlider();
    });

    if (nextBtn) nextBtn.addEventListener('click', () => {
        slidesPerView = getSlidesPerView();
        currentIndex = currentIndex < Math.max(0, slides.length - slidesPerView) ? currentIndex + 1 : 0;
        updateSlider();
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { currentIndex = 0; updateSlider(); }, 200);
    });

    setTimeout(updateSlider, 100);
}