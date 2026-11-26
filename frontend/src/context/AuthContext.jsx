import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('wishdrop_token');
    if (token && token !== 'undefined' && token !== 'null') {
      authService.getMe()
        .then(data => {
          const userData = data?.user || data;
          setUser(userData);
        })
        .catch(() => {
          localStorage.removeItem('wishdrop_token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      localStorage.removeItem('wishdrop_token');
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    const token = data?.token;
    const userData = data?.user || data;
    if (token) {
      localStorage.setItem('wishdrop_token', token);
    }
    setUser(userData);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await authService.register(name, email, password);
    const token = data?.token;
    const userData = data?.user || data;
    if (token) {
      localStorage.setItem('wishdrop_token', token);
    }
    setUser(userData);
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
