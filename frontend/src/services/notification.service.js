import api from './api';

const unwrap = (res) => res.data?.data ?? res.data;

export const notificationService = {
  getNotifications: () => api.get('/notifications').then(unwrap),
  markRead: (id) => api.put(`/notifications/${id}/read`).then(unwrap),
  markAllRead: () => api.put('/notifications/read-all').then(res => res.data),
};
