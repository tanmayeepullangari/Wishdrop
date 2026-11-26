import api from './api';

const unwrap = (res) => res.data?.data ?? res.data;

export const dashboardService = {
  getDashboardSummary: () => api.get('/dashboard').then(unwrap),
  getPriorityPicks: () => api.get('/dashboard/priority').then(unwrap),
  getRecentPriceDrops: () => api.get('/dashboard/price-drops').then(unwrap),
  getTargetReached: () => api.get('/dashboard/target-reached').then(unwrap),
  getAlmostAtTarget: () => api.get('/dashboard/almost-target').then(unwrap),
  getStaleItems: () => api.get('/dashboard/stale').then(unwrap),
  triggerPriceCheck: () => api.post('/dashboard/trigger-price-check').then(unwrap),
};
