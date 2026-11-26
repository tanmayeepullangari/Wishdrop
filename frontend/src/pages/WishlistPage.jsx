import React, { useEffect, useState, useMemo } from 'react';
import { useWishlist } from '../hooks/useWishlist';
import WishlistCard from '../components/wishlist/WishlistCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import WishlistFilters from '../components/wishlist/WishlistFilters';
import EditWishlistModal from '../components/wishlist/EditWishlistModal';
import { Heart, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FILTER_LABELS = {
  ALL: 'All Items',
  HIGH_PRIORITY: 'High Priority',
  NEED: 'Need',
  TARGET_REACHED: 'Target Reached',
  PRICE_DROPPED: 'Price Dropped',
  STALE: 'Stale',
};

export default function WishlistPage() {
  const { items, loading, error, fetchWishlist, archiveItem, markPurchased, updateItem, removeItem } = useWishlist();
  const [filter, setFilter] = useState('ALL');
  const [editingItem, setEditingItem] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlist({ filter });
  }, [fetchWishlist, filter]);

  const filteredItems = useMemo(() => {
    if (!filter || filter === 'ALL') return items;
    return items.filter(item => {
      const isTargetReached = item.targetReached || Boolean(item.targetPrice && item.product && item.product.currentPrice <= item.targetPrice);
      const priceDrop = item.priceDrop ?? (
        item.product?.priceHistory?.length > 1 && item.product.currentPrice < item.product.priceHistory[0].price
          ? ((item.product.priceHistory[0].price - item.product.currentPrice) / item.product.priceHistory[0].price) * 100
          : 0
      );

      switch (filter) {
        case 'HIGH_PRIORITY':
          return item.priority === 'HIGH';
        case 'NEED':
          return item.needType === 'NEED';
        case 'TARGET_REACHED':
          return isTargetReached;
        case 'PRICE_DROPPED':
          return priceDrop > 0;
        case 'STALE': {
          const addedDate = new Date(item.addedAt).getTime();
          const daysOld = (Date.now() - addedDate) / (1000 * 60 * 60 * 24);
          const hasLowDrop = !priceDrop || priceDrop < 5;
          const isLowPriority = item.priority === 'LOW' || item.needType === 'WANT';
          return (!isTargetReached && hasLowDrop && (daysOld >= 7 || isLowPriority));
        }
        default:
          return true;
      }
    });
  }, [items, filter]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track prices, set alerts, and manage your saved products.
          </p>
        </div>
      </div>
      
      <WishlistFilters currentFilter={filter} onFilterChange={setFilter} />

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : items.length === 0 ? (
        <EmptyState 
          icon={Heart} 
          title="Your wishlist is empty" 
          description="Start adding products you want to track."
          actionLabel="Search Products"
          onAction={() => navigate('/search')}
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState 
          icon={Search} 
          title="No matching items" 
          description={`No items in your wishlist match the "${FILTER_LABELS[filter] || filter}" filter.`}
          actionLabel="Show All Items"
          onAction={() => setFilter('ALL')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(item => (
            <WishlistCard 
              key={item.id} 
              item={item} 
              onArchive={archiveItem} 
              onPurchased={markPurchased}
              onEdit={() => setEditingItem(item)}
              onDelete={removeItem}
            />
          ))}
        </div>
      )}

      {editingItem && (
        <EditWishlistModal 
          item={editingItem} 
          onClose={() => setEditingItem(null)} 
          onSave={async (updates) => {
            await updateItem(editingItem.id, updates);
            setEditingItem(null);
            fetchWishlist({ filter });
          }} 
        />
      )}
    </div>
  );
}
