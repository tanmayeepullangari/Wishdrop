import React from 'react';
export default function NotificationBadge({ count }) {
  if (!count) return null;
  return <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-red-500 text-[10px] font-bold text-white">{count > 9 ? '9+' : count}</span>;
}
