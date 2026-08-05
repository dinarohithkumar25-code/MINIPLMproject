import React, { createContext, useState, useEffect, useContext } from 'react';
import { notificationApi } from '../services/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await notificationApi.getNotifications();
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // Refresh every 15s
    return () => clearInterval(interval);
  }, [user]);

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const markAsRead = async (id) => {
    try {
      await notificationApi.markRead(id);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, toasts, addToast, removeToast, markAsRead, refreshNotifications: fetchNotifications }}>
      {children}
      {/* Toast Notification Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map(toast => (
          <div 
            key={toast.id}
            className={`p-4 rounded-lg shadow-xl border flex items-start justify-between transition-all duration-300 transform translate-y-0 ${
              toast.type === 'success' ? 'bg-emerald-950/90 border-emerald-500 text-emerald-100' :
              toast.type === 'error' ? 'bg-rose-950/90 border-rose-500 text-rose-100' :
              toast.type === 'warning' ? 'bg-amber-950/90 border-amber-500 text-amber-100' :
              'bg-sky-950/90 border-sky-500 text-sky-100'
            }`}
          >
            <div className="text-sm font-medium pr-2">{toast.message}</div>
            <button 
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white font-bold ml-2 focus:outline-none"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}
