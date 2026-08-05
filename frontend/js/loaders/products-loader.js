// frontend/js/loaders/products-loader.js
import { UniversalSlider } from '../components/slider.js';

// ==========================================
// ФУНКЦИЯ ДЛЯ СОЗДАНИЯ HTML СЛАЙДА
// ==========================================
function createSlideHTML(product) {
    return `
        <div class="slide">
            <div class="card" onclick="window.location.href='product.html?id=${product.id}'">
                <div class="card-image">
                    <img src="image/${product.image}" alt="${product.name}">
                </div>
                <div class="card-desc">
                    <h4>${product.name}</h4>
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
// ЗАГРУЗЧИК ТОВАРОВ ДЛЯ ГЛАВНОЙ СТРАНИЦЫ
// ==========================================
export async function loadProductsForPage() { 
    try {
        const response = await fetch('/api/products?limit=100');
        const data = await response.json();
        const products = data.products || [];
        
        console.log('📦 Products loaded for sliders:', products.length);
        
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
                    let slides = categoryProducts;
                    
                    // ✅ Теперь createSlideHTML определена!
                    sliderTrack.innerHTML = slides.map(product => createSlideHTML(product)).join('');
                    
                    if (slides.length === 0) {
                        sliderTrack.innerHTML = `
                            <div class="slide" style="flex: 0 0 100%; text-align: center; padding: 60px 0;">
                                <p style="color: #999;">No products in this category yet</p>
                            </div>
                        `;
                    }
                    
                    setTimeout(() => {
                        const slider = pane.closest('.slider');
                        if (slider) {
                            const track = slider.querySelector('.slider-track');
                            const slidesElements = slider.querySelectorAll('.slide');
                            const prevBtn = slider.querySelector('.prev');
                            const nextBtn = slider.querySelector('.next');
                            
                            if (track && slidesElements.length > 0 && slidesElements.length > 1) {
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