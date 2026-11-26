import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Search, Heart, Bell, Menu } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';

const mobileNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/wishlist', icon: Heart, label: 'Wishlist' },
  { to: '/notifications', icon: Bell, label: 'Alerts', hasBadge: true },
  { to: '/settings', icon: Menu, label: 'More' },
];

export default function MobileNav() {
  const { unreadCount } = useNotifications();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around pb-safe z-50">
      {mobileNavItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center w-full py-2 ${
              isActive ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-900'
            }`
          }
        >
          <div className="relative">
            <item.icon className="h-6 w-6" />
            {item.hasBadge && unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-1">{item.label}</span>
        </NavLink>
      ))}
    </div>
  );
}
