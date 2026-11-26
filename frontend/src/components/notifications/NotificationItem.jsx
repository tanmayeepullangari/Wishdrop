import React from 'react';
import { Link } from 'react-router-dom';
import { Target, TrendingDown, Clock, AlertCircle, Check } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';

export default function NotificationItem({ notification, onMarkRead }) {
  const getIcon = () => {
    switch (notification.type) {
      case 'TARGET_REACHED': return <Target className="h-5 w-5 text-emerald-500" />;
      case 'PRICE_DROP': return <TrendingDown className="h-5 w-5 text-emerald-500" />;
      case 'DEADLINE_APPROACHING': return <Clock className="h-5 w-5 text-amber-500" />;
      case 'STALE_ITEM': return <AlertCircle className="h-5 w-5 text-slate-500" />;
      default: return <AlertCircle className="h-5 w-5 text-indigo-500" />;
    }
  };

  return (
    <div 
      className={`p-4 flex items-start space-x-4 cursor-pointer hover:bg-slate-50 transition-colors ${!notification.isRead ? 'bg-indigo-50/30 border-l-4 border-indigo-500' : ''}`}
      onClick={!notification.isRead ? onMarkRead : undefined}
    >
      <div className="flex-shrink-0 mt-1">{getIcon()}</div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm ${!notification.isRead ? 'font-medium text-slate-900' : 'text-slate-600'}`}>
          {notification.message}
        </p>
        {notification.product && (
          <Link 
            to={`/products/${notification.product.id}`} 
            onClick={(e) => {
              e.stopPropagation();
              if (!notification.isRead) onMarkRead();
            }}
            className="text-xs text-indigo-600 hover:underline mt-1 inline-block"
          >
            {notification.product.name}
          </Link>
        )}
        <p className="text-xs text-slate-400 mt-1">{formatRelativeTime(notification.createdAt)}</p>
      </div>
      {!notification.isRead && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMarkRead();
          }}
          title="Mark as read"
          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg transition-colors flex-shrink-0 mt-1"
        >
          <Check className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Mark read</span>
        </button>
      )}
    </div>
  );
}
