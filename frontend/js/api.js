// frontend/js/api.js
const API_BASE = '/api';

export const api = {
  // Продукты
  getProducts: (params = {}) => {
    // Преобразуем объект параметров в query строку (например ?search=table&category=kitchen)
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_BASE}/products${queryString ? '?' + queryString : ''}`;

    return fetch(url).then(r => r.json());
  },
  getProduct: (id) => fetch(`${API_BASE}/products/${id}`).then(r => r.json()),
  getCategories: () => fetch(`${API_BASE}/categories`).then(r => r.json()),

  // Отзывы
  getReviews: (productId) => {
    const params = new URLSearchParams();
    if (productId) {
      params.append('productId', productId);
    }
    const query = params.toString();
    return fetch(`${API_BASE}/reviews${query ? '?' + query : ''}`).then(r => r.json());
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