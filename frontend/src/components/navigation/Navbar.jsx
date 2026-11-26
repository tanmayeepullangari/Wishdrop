import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path.startsWith('/search')) return 'Search Products';
    if (path === '/wishlist') return 'My Wishlist';
    if (path === '/notifications') return 'Notifications';
    if (path === '/archived') return 'Archived Items';
    if (path === '/purchased') return 'Purchased Items';
    if (path === '/settings') return 'Settings';
    if (path.startsWith('/products/')) return 'Product Details';
    return 'WishDrop';
  };

  return (
    <div className="sticky top-0 z-10 flex-shrink-0 flex h-16 bg-white border-b border-slate-200 md:hidden lg:flex">
      <div className="flex-1 px-4 flex justify-between">
        <div className="flex-1 flex items-center">
          <h1 className="text-xl font-bold text-slate-900">{getPageTitle()}</h1>
        </div>
        <div className="ml-4 flex items-center md:ml-6 space-x-4">
          <button 
            onClick={() => navigate('/search')}
            className="p-2 text-slate-400 hover:text-slate-500"
          >
            <Search className="h-6 w-6" />
          </button>
          
          <button 
            onClick={() => navigate('/notifications')}
            className="p-2 text-slate-400 hover:text-slate-500 relative"
          >
            <Bell className="h-6 w-6" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-red-500 ring-2 ring-white" />
            )}
          </button>

          <div className="flex items-center lg:hidden">
            <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
