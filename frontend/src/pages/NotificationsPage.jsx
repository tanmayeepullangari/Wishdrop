import React from 'react';
import { useNotifications } from '../hooks/useNotifications';
import NotificationItem from '../components/notifications/NotificationItem';
import EmptyState from '../components/common/EmptyState';
import { Bell, CheckCircle2 } from 'lucide-react';

export default function NotificationsPage() {
  const { notifications, unreadCount, markAllRead, markRead } = useNotifications();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">Price drop alerts, target reached events, and updates.</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className={`flex items-center text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors ${
              unreadCount > 0 
                ? 'text-indigo-600 hover:text-indigo-800 bg-indigo-50' 
                : 'text-slate-400 bg-slate-100 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 mr-1.5" />
            {unreadCount > 0 ? `Mark all as read (${unreadCount})` : 'All caught up'}
          </button>
        )}
      </div>
      
      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up! " description="No new price drops or target notifications right now." />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden divide-y divide-slate-100">
          {notifications.map(notif => (
            <NotificationItem key={notif.id} notification={notif} onMarkRead={() => markRead(notif.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
