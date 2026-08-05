// ==========================================
// ПОИСК С АВТОКОМПЛИТОМ
// ==========================================

export function initSearchWithSuggestions() {
    const searchInput = document.querySelector('.input-with-svg');
    const searchIcon = document.querySelector('.input-icon');
    
    if (!searchInput) {
        console.log('ℹ️ Search input not found on this page');
        return;
    }
    
    // Создаем контейнер для подсказок
    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.className = 'search-suggestions';
    suggestionsContainer.style.display = 'none';
    searchInput.parentNode.appendChild(suggestionsContainer);
    
    let searchTimeout;
    
    // Функция поиска
    async function fetchSuggestions(query) {
        if (query.length < 2) {
            suggestionsContainer.style.display = 'none';
            return;
        }
        
        try {
            const response = await fetch(`/api/products?search=${encodeURIComponent(query)}&limit=5`);
            const data = await response.json();
            const products = data.products || [];
            
            if (products.length === 0) {
                suggestionsContainer.innerHTML = `
                    <div class="suggestion-item no-results">
                        No products found for "${query}"
                    </div>
                `;
            } else {
                suggestionsContainer.innerHTML = products.map(product => `
                    <a href="product.html?id=${product.id}" class="suggestion-item">
                        <img src="image/${product.image}" alt="${product.name}" width="40" height="40">
                        <div class="suggestion-info">
                            <span class="suggestion-name">${product.name}</span>
                            <span class="suggestion-price">$${product.price}</span>
                        </div>
                    </a>
                `).join('');
            }
            
            suggestionsContainer.style.display = 'block';
            
        } catch (error) {
            console.error('Search error:', error);
            suggestionsContainer.style.display = 'none';
        }
    }
    
    // Ввод текста
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        
        if (query.length === 0) {
            suggestionsContainer.style.display = 'none';
            return;
        }
        
        searchTimeout = setTimeout(() => {
            fetchSuggestions(query);
        }, 300);
    });
    
    // Поиск по Enter
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query.length > 0) {
                window.location.href = `shop.html?search=${encodeURIComponent(query)}`;
            }
        }
    });
    
    // Клик по иконке
    if (searchIcon) {
        searchIcon.addEventListener('click', () => {
            const query = searchInput.value.trim();
            if (query.length > 0) {
                window.location.href = `shop.html?search=${encodeURIComponent(query)}`;
            } else {
                searchInput.focus();
            }
        });
    }
    
    // Закрытие подсказок при клике вне
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.input-wrapper')) {
            suggestionsContainer.style.display = 'none';
        }
    });
}