import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Notification } from '../types';
import { getNotificationsForUser } from '../services/mockApi';
import { useAuth } from '../hooks/useAuth';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAllAsRead: () => void;
}

export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchNotifications = useCallback(async () => {
    if (user) {
      const userNotifications = await getNotificationsForUser(user);
      setNotifications(userNotifications);
    } else {
      setNotifications([]);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // Re-check every minute
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const markAllAsRead = useCallback(() => {
    const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
    if (unreadIds.length === 0) return;

    const readNotifications = JSON.parse(localStorage.getItem('lms_read_notifications') || '[]');
    const newReadNotifications = [...new Set([...readNotifications, ...unreadIds])];
    localStorage.setItem('lms_read_notifications', JSON.stringify(newReadNotifications));

    setNotifications(prev => 
        prev.map(n => n.read ? n : { ...n, read: true })
    );
  }, [notifications]);

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);

  const value = useMemo(() => ({
    notifications,
    unreadCount,
    markAllAsRead,
  }), [notifications, unreadCount, markAllAsRead]);

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};