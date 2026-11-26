import React, { useEffect, useState } from 'react';
import { wishlistService } from '../services/wishlist.service';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { Archive, RefreshCw, Trash2 } from 'lucide-react';
import { formatPrice } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function ArchivedPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArchived();
  }, []);

  const fetchArchived = async () => {
    try {
      const data = await wishlistService.getArchivedItems();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to load archived items');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    try {
      await wishlistService.restoreItem(id);
      setItems(items.filter(i => i.id !== id));
      toast.success('Item restored to active wishlist!');
    } catch (error) {
      toast.error('Failed to restore item');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this item?')) return;
    try {
      await wishlistService.deleteWishlistItem(id);
      setItems(items.filter(i => i.id !== id));
      toast.success('Item permanently deleted');
    } catch (error) {
      toast.error('Failed to delete item');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Archived Items</h1>
        <p className="text-sm text-slate-500 mt-1">
          Items here are paused and not actively price-tracked until restored.
        </p>
      </div>
      
      {items.length === 0 ? (
        <EmptyState 
          icon={Archive} 
          title="No archived items" 
          description="Items you archive to pause tracking will appear here." 
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 transition-all">
              <div className="flex gap-3">
                <img 
                  src={item.product?.imageUrl || 'https://placehold.co/64x64?text=No+Image'} 
                  alt={item.product?.name} 
                  className="w-16 h-16 object-cover rounded-lg border border-slate-200 flex-shrink-0" 
                  onError={(e) => { e.target.src = 'https://placehold.co/64x64?text=No+Image'; }}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">{item.product?.name}</h3>
                  <p className="mt-1 text-sm font-bold text-slate-700">
                    {formatPrice(item.product?.currentPrice, item.product?.currency)}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex gap-2 pt-3 border-t border-slate-100">
                <button 
                  onClick={() => handleRestore(item.id)} 
                  className="flex-1 flex items-center justify-center py-2 px-3 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-sm font-medium transition-colors"
                >
                  <RefreshCw className="w-4 h-4 mr-1.5" /> Restore
                </button>
                <button 
                  onClick={() => handleDelete(item.id)} 
                  className="flex-1 flex items-center justify-center py-2 px-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-sm font-medium transition-colors"
                >
                  <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
