import React, { createContext, useState, useEffect, useContext } from 'react';
import { notificationService } from '../services/notification.service';
import { AuthContext } from './AuthContext';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await notificationService.getNotifications();
      const list = Array.isArray(data) ? data : (data?.notifications || []);
      const count = typeof data?.unreadCount === 'number' ? data.unreadCount : list.filter(n => !n.isRead).length;
      setNotifications(list);
      setUnreadCount(count);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const markRead = async (id) => {
    // Optimistic UI update
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));

    try {
      await notificationService.markRead(id);
    } catch (error) {
      console.error("Failed to mark notification as read", error);
      fetchNotifications();
    }
  };

  const markAllRead = async () => {
    // Optimistic UI update
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);

    try {
      await notificationService.markAllRead();
    } catch (error) {
      console.error("Failed to mark all notifications as read", error);
      fetchNotifications();
    }
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, fetchNotifications, markRead, markAllRead }}>
      {children}
    </NotificationContext.Provider>
  );
};
