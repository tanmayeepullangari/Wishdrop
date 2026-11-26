import api from './api';

// Backend returns { success: true, data: ... } — we unwrap .data.data for items
const unwrap = (res) => res.data?.data ?? res.data;

export const wishlistService = {
  getWishlist: (filters) => api.get('/wishlist', { params: filters }).then(unwrap),
  addToWishlist: (data) => api.post('/wishlist', data).then(unwrap),
  getWishlistItem: (id) => api.get(`/wishlist/${id}`).then(unwrap),
  updateWishlistItem: (id, data) => api.put(`/wishlist/${id}`, data).then(unwrap),
  deleteWishlistItem: (id) => api.delete(`/wishlist/${id}`).then(res => res.data),
  updatePriority: (id, priority) => api.put(`/wishlist/${id}/priority`, { priority }).then(unwrap),
  updateTargetPrice: (id, targetPrice) => api.put(`/wishlist/${id}/target`, { targetPrice }).then(unwrap),
  archiveItem: (id) => api.put(`/wishlist/${id}/archive`).then(unwrap),
  restoreItem: (id) => api.put(`/wishlist/${id}/restore`).then(unwrap),
  markPurchased: (id) => api.put(`/wishlist/${id}/purchased`).then(unwrap),
  getArchivedItems: () => api.get('/wishlist/archived').then(unwrap),
  getPurchasedItems: () => api.get('/wishlist/purchased').then(unwrap),
};
