import api from './api';

const unwrap = (res) => res.data?.data ?? res.data;

export const productService = {
  searchProducts: (query) => api.get('/products/search', { params: { q: query } }).then(unwrap),
  importByUrl: (url) => api.post('/products/import-url', { url }).then(unwrap),
  getProduct: (id) => api.get(`/products/${id}`).then(unwrap),
  getProductPrices: (id) => api.get(`/products/${id}/prices`).then(unwrap),
};
