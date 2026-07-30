// ==========================================
// ЗАГРУЗЧИК ТОВАРОВ ДЛЯ ГЛАВНОЙ СТРАНИЦЫ
// ==========================================

async function loadProductsToSliders() {
    try {
        const response = await fetch('/api/products?limit=100');
        const data = await response.json();
        const products = data.products || [];
        
        console.log('📦 Products loaded for sliders:', products.length);
        
        // Группируем товары по категориям
        const categories = ['Chair', 'Beds', 'Sofa', 'Lamp'];
        const tabPanes = document.querySelectorAll('.tab-pane');
        
        if (tabPanes.length === 0) {
            console.log('❌ Tab panes not found on this page');
            return;
        }
        
        tabPanes.forEach((pane, index) => {
            if (index < categories.length) {
                const category = categories[index];
                const categoryProducts = products.filter(p => p.category === category);
                const sliderTrack = pane.querySelector('.slider-track');
                
                if (sliderTrack) {
                    // Если товаров в категории меньше 5, дублируем их для красивой карусели
                    let slides = [];
                    if (categoryProducts.length > 0) {
                        // Берем все товары категории
                        slides = categoryProducts;
                    } else {
                        // Если нет товаров в категории, показываем заглушку
                        slides = [];
                    }
                    
                    // Генерируем HTML для слайдов
                    sliderTrack.innerHTML = slides.map(product => createSlideHTML(product)).join('');
                    
                    // Если товаров нет, показываем сообщение
                    if (slides.length === 0) {
                        sliderTrack.innerHTML = `
                            <div class="slide" style="flex: 0 0 100%; text-align: center; padding: 60px 0;">
                                <p style="color: #999;">No products in this category yet</p>
                            </div>
                        `;
                    }
                    
                    // Пересоздаем слайдер
                    setTimeout(() => {
                        const slider = pane.closest('.slider');
                        if (slider) {
                            const track = slider.querySelector('.slider-track');
                            const slidesElements = slider.querySelectorAll('.slide');
                            const prevBtn = slider.querySelector('.prev');
                            const nextBtn = slider.querySelector('.next');
                            
                            // Удаляем старый слайдер, если он был создан ранее
                            if (slider._sliderInstance) {
                                // Просто обновляем
                            }
                            
                            if (track && slidesElements.length > 0 && slidesElements.length > 1) {
                                // Создаем новый экземпляр слайдера
                                const sliderInstance = new UniversalSlider({
                                    container: slider,
                                    track: track,
                                    slides: slidesElements,
                                    prevBtn: prevBtn,
                                    nextBtn: nextBtn,
                                    breakpoints: {
                                        1200: 4,
                                        992: 3,
                                        768: 2,
                                        576: 1
                                    },
                                    defaultSlides: 1
                                });
                                slider._sliderInstance = sliderInstance;
                                console.log(`✅ Slider for ${category} initialized with ${slidesElements.length} slides`);
                            } else if (slidesElements.length <= 1) {
                                // Если только один товар, скрываем кнопки
                                if (prevBtn) prevBtn.classList.add('hidden');
                                if (nextBtn) nextBtn.classList.add('hidden');
                            }
                        }
                    }, 150);
                }
            }
        });
        
        console.log('✅ All product sliders loaded');
    } catch (error) {
        console.error('❌ Error loading products to sliders:', error);
    }
}

// ==========================================
// ФУНКЦИЯ ДЛЯ СОЗДАНИЯ HTML СЛАЙДА
// ==========================================
function createSlideHTML(product) {
    const starsHtml = renderStars(product.rating || 0);
    
    return `
        <div class="slide">
            <div class="card" onclick="window.location.href='product.html?id=${product.id}'">
                <div class="card-image">
                    <img src="image/${product.image}" alt="${product.name}">
                </div>
                <div class="card-desc">
                    <h4>${product.name}</h4>
                    <div class="card-stars">${starsHtml}</div>
                    <div class="card-cost">
                        <p><span>$</span>${product.price}</p>
                        <button class="plus-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M19.4972 9.74861C19.4972 8.97946 18.8737 8.35595 18.1046 8.35595H11.1413V1.39266C11.1413 0.623514 10.5178 0 9.74861 0C8.97946 0 8.35595 0.623514 8.35595 1.39266V8.35595H1.39266C0.623514 8.35595 0 8.97946 0 9.74861C0 10.5178 0.623514 11.1413 1.39266 11.1413H8.35595V18.1046C8.35595 18.8737 8.97946 19.4972 9.74861 19.4972C10.5178 19.4972 11.1413 18.8737 11.1413 18.1046V11.1413H18.1046C18.8737 11.1413 19.4972 10.5178 19.4972 9.74861Z" fill="white"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// ФУНКЦИЯ ДЛЯ ЗВЕЗД
// ==========================================
function renderStars(rating) {
    const fullStars = Math.floor(rating || 0);
    let html = '';
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            html += `<svg width="16" height="15" viewBox="0 0 16 15" fill="none"><path d="M12.124 9.00231C11.9267 9.19348 11.8361 9.46995 11.881 9.74108L12.5581 13.4882C12.6152 13.8058 12.4812 14.1272 12.2154 14.3108C11.9549 14.5012 11.6084 14.524 11.3243 14.3717L7.95111 12.6124C7.83382 12.5499 7.70359 12.5164 7.57031 12.5126H7.36391C7.29232 12.5233 7.22225 12.5461 7.15828 12.5812L3.78435 14.3489C3.61755 14.4326 3.42867 14.4623 3.2436 14.4326C2.79273 14.3473 2.49189 13.9178 2.56577 13.4646L3.2436 9.71747C3.28854 9.44405 3.19791 9.16606 3.00065 8.97185L0.250475 6.30619C0.0204689 6.08303 -0.0595002 5.74792 0.045602 5.44556C0.147658 5.14396 0.408128 4.92385 0.722673 4.87435L4.50787 4.32522C4.79576 4.29552 5.04862 4.12035 5.17809 3.8614L6.84602 0.441738C6.88562 0.365576 6.93665 0.295507 6.99834 0.236101L7.06688 0.182788C7.10268 0.143184 7.14381 0.110434 7.1895 0.0837779L7.27252 0.0533132L7.40199 0H7.72263C8.009 0.0297031 8.26109 0.201067 8.39285 0.45697L10.0829 3.8614C10.2047 4.11045 10.4416 4.28333 10.715 4.32522L14.5002 4.87435C14.8201 4.92005 15.0874 5.14091 15.1933 5.44556C15.293 5.75097 15.207 6.08608 14.9724 6.30619L12.124 9.00231Z" fill="#F6B76F"/></svg>`;
        } else {
            html += `<svg width="16" height="15" viewBox="0 0 16 15" fill="none"><path opacity="0.2" d="M12.124 9.00231C11.9267 9.19348 11.8361 9.46995 11.881 9.74108L12.5581 13.4882C12.6152 13.8058 12.4812 14.1272 12.2154 14.3108C11.9549 14.5012 11.6084 14.524 11.3243 14.3717L7.95111 12.6124C7.83382 12.5499 7.70359 12.5164 7.57031 12.5126H7.36391C7.29232 12.5233 7.22225 12.5461 7.15828 12.5812L3.78435 14.3489C3.61755 14.4326 3.42867 14.4623 3.2436 14.4326C2.79273 14.3473 2.49189 13.9178 2.56577 13.4646L3.2436 9.71747C3.28854 9.44405 3.19791 9.16606 3.00065 8.97185L0.250475 6.30619C0.0204689 6.08303 -0.0595002 5.74792 0.045602 5.44556C0.147658 5.14396 0.408128 4.92385 0.722673 4.87435L4.50787 4.32522C4.79576 4.29552 5.04862 4.12035 5.17809 3.8614L6.84602 0.441738C6.88562 0.365576 6.93665 0.295507 6.99834 0.236101L7.06688 0.182788C7.10268 0.143184 7.14381 0.110434 7.1895 0.0837779L7.27252 0.0533132L7.40199 0H7.72263C8.009 0.0297031 8.26109 0.201067 8.39285 0.45697L10.0829 3.8614C10.2047 4.11045 10.4416 4.28333 10.715 4.32522L14.5002 4.87435C14.8201 4.92005 15.0874 5.14091 15.1933 5.44556C15.293 5.75097 15.207 6.08608 14.9724 6.30619L12.124 9.00231Z" fill="#F6B76F"/></svg>`;
        }
    }
    return html;
}

// ==========================================
// ЗАГРУЗКА ТОВАРОВ НА ГЛАВНУЮ
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    // Если есть слайдеры на странице — загружаем товары
    if (document.querySelector('.tab-pane')) {
        // Ждем загрузку компонентов header/footer
        setTimeout(() => {
            loadProductsToSliders();
        }, 300);
    }
});