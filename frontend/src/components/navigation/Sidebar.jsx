import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Search, Heart, Bell, Archive, ShoppingBag, Settings, LogOut, Droplets } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/search', icon: Search, label: 'Search Products' },
  { to: '/wishlist', icon: Heart, label: 'My Wishlist' },
  { to: '/notifications', icon: Bell, label: 'Notifications', hasBadge: true },
  { to: '/archived', icon: Archive, label: 'Archived' },
  { to: '/purchased', icon: ShoppingBag, label: 'Purchased' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();

  return (
    <div className="hidden md:flex md:flex-shrink-0">
      <div className="flex flex-col w-64 bg-white border-r border-slate-200">
        <div className="flex items-center h-16 px-6 border-b border-slate-200">
          <Droplets className="h-8 w-8 text-indigo-600" />
          <span className="ml-3 text-xl font-bold text-slate-900">WishDrop</span>
        </div>
        <div className="flex-1 overflow-y-auto pt-5 pb-4">
          <nav className="mt-2 px-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                    isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <item.icon className="mr-3 flex-shrink-0 h-5 w-5" />
                <span className="flex-1">{item.label}</span>
                {item.hasBadge && unreadCount > 0 && (
                  <span className="bg-red-500 text-white py-0.5 px-2 rounded-full text-xs">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex-shrink-0 flex border-t border-slate-200 p-4">
          <div className="flex-shrink-0 w-full group block">
            <div className="flex items-center">
              <div>
                <div className="inline-block h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                  {user?.name?.charAt(0) || 'U'}
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                  {user?.name}
                </p>
                <button
                  onClick={logout}
                  className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center"
                >
                  <LogOut className="mr-1 h-3 w-3" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
