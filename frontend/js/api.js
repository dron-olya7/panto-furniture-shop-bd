// frontend/js/api.js
const API_BASE = '/api';

export const api = {
  // Продукты
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/products?${query}`).then(r => r.json());
  },
  getProduct: (id) => fetch(`${API_BASE}/products/${id}`).then(r => r.json()),
  getCategories: () => fetch(`${API_BASE}/products/categories`).then(r => r.json()),

  // Отзывы
  getReviews: (productId) => {
    const query = productId ? `?productId=${productId}` : '';
    return fetch(`${API_BASE}/reviews${query}`).then(r => r.json());
  },
  createReview: (data) => fetch(`${API_BASE}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // Заказы
  createOrder: (data) => fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
};