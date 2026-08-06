// ==========================================
// СТРАНИЦА МАГАЗИНА - ЛОГИКА
// ==========================================
import { loadPartials } from './loaders/loader.js';
import { openCart, closeCart, addToCart, updateCartBadge } from './cart.js';
import { initUserMenu } from './user-menu.js';


// Делаем функции глобальными для HTML onclick
window.openCart = openCart;
window.closeCart = closeCart;
window.addToCart = addToCart;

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

document.addEventListener('DOMContentLoaded', async function () {
    console.log('🚀 Shop Page Starting...');

    try {
        // Загружаем все части (Header, Footer, Cart Popup)
        await loadPartials();
        console.log('✅ All partials loaded');

        initUserMenu();


        // Эффект шапки при скролле
        initHeaderScroll();
        

        let currentPage = 1;
        let selectedCategories = ['all'];
        let currentSort = 'newest';
        let currentMaxPrice = 1500;
        let currentSearch = '';
        const ITEMS_PER_PAGE = 6;

        // ==========================================
        // 1. ЧТЕНИЕ ПАРАМЕТРОВ ИЗ URL
        // ==========================================
        const urlParams = new URLSearchParams(window.location.search);
        const categoryFromUrl = urlParams.get('category');
        const searchFromUrl = urlParams.get('search');

        if (searchFromUrl) {
            currentSearch = searchFromUrl;
            const heroTitle = document.querySelector('.shop-hero h1');
            const heroSubtitle = document.querySelector('.shop-hero p');
            if (heroTitle) heroTitle.textContent = '🔍 Search Results';
            if (heroSubtitle) heroSubtitle.textContent = `Results for "${searchFromUrl}"`;
        }

        if (categoryFromUrl) {
            const allCheckbox = document.querySelector('.category-filter[value="all"]');
            const categoryCheckboxes = document.querySelectorAll('.category-filter');

            categoryCheckboxes.forEach(cb => cb.checked = false);

            const targetCheckbox = document.querySelector(`.category-filter[value="${categoryFromUrl}"]`);
            if (targetCheckbox) {
                targetCheckbox.checked = true;
                selectedCategories = [categoryFromUrl];

                const heroTitle = document.querySelector('.shop-hero h1');
                const heroSubtitle = document.querySelector('.shop-hero p');
                if (heroTitle) heroTitle.textContent = categoryFromUrl;
                if (heroSubtitle) heroSubtitle.textContent = `Explore our ${categoryFromUrl} collection`;
            }
        }

        // ==========================================
        // 2. ЭЛЕМЕНТЫ УПРАВЛЕНИЯ
        // ==========================================
        const priceRange = document.getElementById('priceRange');
        const maxPriceDisplay = document.getElementById('maxPriceDisplay');
        const maxPriceInput = document.getElementById('maxPriceInput');
        const productsGrid = document.getElementById('productsGrid');
        const shopCount = document.getElementById('shopCount');
        const pagination = document.getElementById('pagination');
        const sortSelect = document.getElementById('sort');
        const applyBtn = document.getElementById('applyFilters');

        // ==========================================
        // 3. ЗАГРУЗКА ТОВАРОВ
        // ==========================================
        function loadProducts() {
            if (!productsGrid) return;

            productsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px 0; color: #666;">
                    <div class="loader"></div>
                    <p>Loading products...</p>
                </div>
            `;

            let url = `/api/products?page=${currentPage}&limit=${ITEMS_PER_PAGE}&sort=${currentSort}&maxPrice=${currentMaxPrice}`;

            if (currentSearch) {
                url += `&search=${encodeURIComponent(currentSearch)}`;
            }

            const categories = selectedCategories.filter(c => c !== 'all');
            if (categories.length > 0 && !selectedCategories.includes('all')) {
                url += `&category=${categories.join(',')}`;
            }

            fetch(url)
                .then(res => res.json())
                .then(data => {
                    renderProducts(data.products);
                    renderPagination(data.pagination);
                    if (shopCount) {
                        shopCount.textContent = `Showing ${data.products.length} of ${data.pagination.total} products`;
                    }
                })
                .catch(err => {
                    console.error('Error loading products:', err);
                    if (productsGrid) {
                        productsGrid.innerHTML = `
                            <div style="grid-column: 1/-1; text-align: center; padding: 60px 0; color: #E58411;">
                                <p>Error loading products. Please try again.</p>
                                <button onclick="loadProducts()" style="margin-top: 20px; padding: 10px 30px; background: #E58411; color: white; border: none; border-radius: 8px; cursor: pointer;">
                                    Retry
                                </button>
                            </div>
                        `;
                    }
                });
        }

        // ==========================================
        // 4. РЕНДЕР ТОВАРОВ
        // ==========================================
        function renderProducts(products) {
            if (!productsGrid) return;

            if (!products || products.length === 0) {
                productsGrid.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 60px 0; color: #666;">
                        <p style="font-size: 24px;">😕 No products found</p>
                        <p style="margin-top: 10px;">Try adjusting your filters</p>
                    </div>
                `;
                return;
            }

            productsGrid.innerHTML = products.map(product => {
                const starsHtml = renderStars(product.rating || 0);
                const badgeHtml = product.badge ? `<span class="product-badge">${product.badge}</span>` : '';
                const oldPriceHtml = product.old_price ? 
                    `<span style="text-decoration: line-through; color: #999; font-size: 14px; margin-left: 8px;">$${product.old_price}</span>` : '';

                return `
                    <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
                        <div class="product-image">
                            <img src="image/${product.image}" alt="${product.name}" loading="lazy">
                            ${badgeHtml}
                        </div>
                        <div class="product-info">
                            <h4>${product.name}</h4>
                            <div class="product-stars">
                                ${starsHtml}
                            </div>
                            <div class="product-price">
                                <span class="price">$${product.price}</span>
                                ${oldPriceHtml}
                                <button class="plus-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                        <path d="M19.4972 9.74861C19.4972 8.97946 18.8737 8.35595 18.1046 8.35595H11.1413V1.39266C11.1413 0.623514 10.5178 0 9.74861 0C8.97946 0 8.35595 0.623514 8.35595 1.39266V8.35595H1.39266C0.623514 8.35595 0 8.97946 0 9.74861C0 10.5178 0.623514 11.1413 1.39266 11.1413H8.35595V18.1046C8.35595 18.8737 8.97946 19.4972 9.74861 19.4972C10.5178 19.4972 11.1413 18.8737 11.1413 18.1046V11.1413H18.1046C18.8737 11.1413 19.4972 10.5178 19.4972 9.74861Z" fill="white"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // ==========================================
        // 5. РЕНДЕР ЗВЕЗД
        // ==========================================
        function renderStars(rating) {
            const fullStars = Math.floor(rating);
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
        // 6. ПАГИНАЦИЯ
        // ==========================================
        function renderPagination(paginationData) {
            if (!pagination) return;

            if (paginationData.pages <= 1) {
                pagination.innerHTML = '';
                return;
            }

            let html = '';
            
            if (paginationData.page > 1) {
                html += `<button class="page-btn" onclick="goToPage(${paginationData.page - 1})">‹</button>`;
            }

            for (let i = 1; i <= paginationData.pages; i++) {
                const isActive = i === paginationData.page ? 'active' : '';
                html += `<button class="page-btn ${isActive}" onclick="goToPage(${i})">${i}</button>`;
            }

            if (paginationData.page < paginationData.pages) {
                html += `<button class="page-btn" onclick="goToPage(${paginationData.page + 1})">›</button>`;
            }

            pagination.innerHTML = html;
        }

        window.goToPage = function (page) {
            currentPage = page;
            loadProducts();
            window.scrollTo({ top: 400, behavior: 'smooth' });
        };

        // ==========================================
        // 7. ФИЛЬТРЫ КАТЕГОРИЙ
        // ==========================================
        const categoryCheckboxes = document.querySelectorAll('.category-filter');

        categoryCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function () {
                const value = this.value;

                if (value === 'all') {
                    if (this.checked) {
                        categoryCheckboxes.forEach(cb => {
                            if (cb.value !== 'all') cb.checked = false;
                        });
                        selectedCategories = ['all'];
                    } else {
                        const anyChecked = Array.from(categoryCheckboxes).some(cb =>
                            cb.value !== 'all' && cb.checked
                        );
                        if (!anyChecked) {
                            this.checked = true;
                            selectedCategories = ['all'];
                        } else {
                            selectedCategories = selectedCategories.filter(c => c !== 'all');
                        }
                    }
                } else {
                    if (this.checked) {
                        const allCheckbox = document.querySelector('.category-filter[value="all"]');
                        if (allCheckbox) allCheckbox.checked = false;
                        selectedCategories = selectedCategories.filter(c => c !== 'all');
                        if (!selectedCategories.includes(value)) {
                            selectedCategories.push(value);
                        }
                    } else {
                        selectedCategories = selectedCategories.filter(c => c !== value);
                        if (selectedCategories.length === 0) {
                            const allCheckbox = document.querySelector('.category-filter[value="all"]');
                            if (allCheckbox) allCheckbox.checked = true;
                            selectedCategories = ['all'];
                        }
                    }
                }
            });
        });

        // ==========================================
        // 8. ЦЕНА
        // ==========================================
        if (priceRange) {
            priceRange.addEventListener('input', function () {
                const value = parseInt(this.value);
                currentMaxPrice = value;
                if (maxPriceDisplay) maxPriceDisplay.textContent = `$${value}`;
                if (maxPriceInput) maxPriceInput.value = value;
            });
        }

        if (maxPriceInput) {
            maxPriceInput.addEventListener('input', function () {
                let value = parseInt(this.value) || 0;
                if (value < 0) value = 0;
                if (value > 1500) value = 1500;
                currentMaxPrice = value;
                if (priceRange) {
                    priceRange.value = value;
                    if (maxPriceDisplay) maxPriceDisplay.textContent = `$${value}`;
                }
            });
        }

        // ==========================================
        // 9. СОРТИРОВКА
        // ==========================================
        if (sortSelect) {
            sortSelect.addEventListener('change', function () {
                currentSort = this.value;
                currentPage = 1;
                loadProducts();
            });
        }

        // ==========================================
        // 10. ПРИМЕНЕНИЕ ФИЛЬТРОВ
        // ==========================================
        if (applyBtn) {
            applyBtn.addEventListener('click', function () {
                if (maxPriceInput) {
                    let val = parseInt(maxPriceInput.value) || 1500;
                    if (val > 1500) val = 1500;
                    if (val < 0) val = 0;
                    currentMaxPrice = val;
                    maxPriceInput.value = val;
                    if (priceRange) {
                        priceRange.value = val;
                        if (maxPriceDisplay) maxPriceDisplay.textContent = `$${val}`;
                    }
                }
                currentPage = 1;
                loadProducts();
            });
        }

        // ==========================================
        // 11. ОТКРЫТИЕ КОРЗИНЫ ПО КЛИКУ
        // ==========================================
        document.querySelector('.busket')?.addEventListener('click', function(e) {
            e.preventDefault();
            openCart();
        });

        // ==========================================
        // 12. ЗАГРУЗКА
        // ==========================================
        loadProducts();
        updateCartBadge();

        window.addEventListener('storage', function(e) {
            if (e.key === 'cart') {
                updateCartBadge();
            }
        });

    } catch (error) {
        console.error('❌ Error initializing shop page:', error);
    }
});