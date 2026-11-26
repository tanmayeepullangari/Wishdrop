import api from './api';

const unwrap = (res) => res.data?.data ?? res.data;

export const authService = {
  register: (name, email, password) => api.post('/auth/register', { name, email, password }).then(unwrap),
  login: (email, password) => api.post('/auth/login', { email, password }).then(unwrap),
  getMe: () => api.get('/auth/me').then(unwrap),
  logout: () => {
    localStorage.removeItem('wishdrop_token');
    localStorage.removeItem('wishdrop_user');
  }
};
