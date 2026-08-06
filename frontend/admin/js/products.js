// ==========================================
// УПРАВЛЕНИЕ ТОВАРАМИ
// ==========================================

let products = [];
let currentPage = 1;
const ITEMS_PER_PAGE = 10;

// Получить админа
const adminUser = JSON.parse(localStorage.getItem('adminUser'));

// ==========================================
// ЗАГРУЗКА ТОВАРОВ
// ==========================================
export async function loadProducts() {
    try {
        const response = await fetch('/api/admin/products', {
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) throw new Error('Failed to load products');

        const data = await response.json();
        products = data.products || [];
        renderProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsGrid').innerHTML = `
            <div class="error-message">Failed to load products. Please try again.</div>
        `;
    }
}

// ==========================================
// РЕНДЕР ТОВАРОВ
// ==========================================
function renderProducts() {
    const container = document.getElementById('productsGrid');
    const pagination = document.getElementById('productsPagination');

    if (!container) return;

    if (products.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No products yet. Add your first product!</p>
            </div>
        `;
        if (pagination) pagination.innerHTML = '';
        return;
    }

    // Пагинация
    const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE);
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    const pageProducts = products.slice(start, end);

    // Рендер товаров
    container.innerHTML = pageProducts.map(product => `
        <div class="product-row" data-id="${product.id}">
            <div class="product-cell product-image-cell">
                <img src="/image/${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-cell product-name-cell">
                <strong>${product.name}</strong>
                <span class="product-category-tag">${product.category}</span>
            </div>
            <div class="product-cell product-price-cell">$${product.price}</div>
            <div class="product-cell product-stock-cell">
                <span class="stock-badge ${product.in_stock ? 'in-stock' : 'out-of-stock'}">
                    ${product.in_stock ? 'In Stock' : 'Out of Stock'}
                </span>
            </div>
            <div class="product-cell product-actions-cell">
                <button class="btn-edit" onclick="window.editProduct(${product.id})">✏️</button>
                <button class="btn-delete" onclick="window.deleteProduct(${product.id})">🗑️</button>
            </div>
        </div>
    `).join('');

    // Пагинация
    if (pagination) {
        if (totalPages > 1) {
            let paginationHtml = '';
            for (let i = 1; i <= totalPages; i++) {
                paginationHtml += `
                    <button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="window.goToPage(${i})">
                        ${i}
                    </button>
                `;
            }
            pagination.innerHTML = paginationHtml;
        } else {
            pagination.innerHTML = '';
        }
    }
}

// ==========================================
// ПАГИНАЦИЯ
// ==========================================
window.goToPage = function(page) {
    currentPage = page;
    renderProducts();
};

// ==========================================
// ОТКРЫТИЕ ФОРМЫ ДОБАВЛЕНИЯ
// ==========================================
export function openAddProduct() {
    document.getElementById('productFormTitle').textContent = 'Add New Product';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productFormOverlay').classList.add('active');
}

// ==========================================
// ЗАКРЫТИЕ ФОРМЫ
// ==========================================
export function closeProductForm() {
    document.getElementById('productFormOverlay').classList.remove('active');
}

// ==========================================
// РЕДАКТИРОВАНИЕ ТОВАРА
// ==========================================
export async function editProduct(id) {
    try {
        const response = await fetch(`/api/products/${id}`);
        const data = await response.json();
        const product = data.product;

        document.getElementById('productFormTitle').textContent = 'Edit Product';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productOldPrice').value = product.old_price || '';
        document.getElementById('productImage').value = product.image || '';
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productBadge').value = product.badge || '';
        document.getElementById('productInStock').checked = product.in_stock !== 0;

        document.getElementById('productFormOverlay').classList.add('active');
    } catch (error) {
        console.error('Error loading product:', error);
        alert('Failed to load product data');
    }
}

// ==========================================
// СОХРАНЕНИЕ ТОВАРА
// ==========================================
export async function saveProduct(e) {
    e.preventDefault();

    const id = document.getElementById('productId').value;
    const data = {
        name: document.getElementById('productName').value.trim(),
        category: document.getElementById('productCategory').value,
        price: parseFloat(document.getElementById('productPrice').value),
        old_price: parseFloat(document.getElementById('productOldPrice').value) || null,
        image: document.getElementById('productImage').value.trim(),
        description: document.getElementById('productDescription').value.trim(),
        badge: document.getElementById('productBadge').value.trim() || null,
        in_stock: document.getElementById('productInStock').checked ? 1 : 0
    };

    try {
        const url = id ? `/api/admin/products/${id}` : '/api/admin/products';
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': adminUser.id
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) throw new Error('Failed to save product');

        alert(id ? 'Product updated successfully!' : 'Product added successfully!');
        closeProductForm();
        await loadProducts();
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Failed to save product. Please try again.');
    }
}

// ==========================================
// УДАЛЕНИЕ ТОВАРА
// ==========================================
export async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch(`/api/admin/products/${id}`, {
            method: 'DELETE',
            headers: { 'x-user-id': adminUser.id }
        });

        if (!response.ok) throw new Error('Failed to delete product');

        alert('Product deleted successfully!');
        await loadProducts();
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product. Please try again.');
    }
}

// Делаем функции глобальными для HTML onclick
window.openAddProduct = openAddProduct;
window.closeProductForm = closeProductForm;
window.editProduct = editProduct;
window.saveProduct = saveProduct;
window.deleteProduct = deleteProduct;

// ==========================================
// НАВИГАЦИЯ
// ==========================================

import { loadOrders } from './orders.js';

export function initNavigation() {
    document.querySelectorAll('.sidebar-nav a[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;

            document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
            document.getElementById(`page-${page}`).classList.add('active');

            document.getElementById('pageTitle').textContent = link.textContent.trim();

            // Загружаем данные при переходе
            if (page === 'products' && typeof window.loadProducts === 'function') {
                setTimeout(window.loadProducts, 100);
            }
            if (page === 'orders' && typeof window.loadOrders === 'function') {
                setTimeout(window.loadOrders, 100);
            }
        });
    });
}

export function initSidebarToggle() {
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('collapsed');
    });
}