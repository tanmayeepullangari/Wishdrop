import React, { useEffect, useState } from 'react';
import { wishlistService } from '../services/wishlist.service';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { ShoppingBag, ExternalLink, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatPrice, formatDate } from '../utils/formatters';

export default function PurchasedPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPurchased();
  }, []);

  const fetchPurchased = async () => {
    try {
      const data = await wishlistService.getPurchasedItems();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to load purchased items');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Purchased Items</h1>
        <p className="text-sm text-slate-500 mt-1">
          History of all products you successfully tracked and bought.
        </p>
      </div>
      
      {items.length === 0 ? (
        <EmptyState 
          icon={ShoppingBag} 
          title="No purchased items yet" 
          description="When you buy a product from your wishlist, mark it as purchased to keep track of your shopping history." 
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-emerald-100 p-5 flex flex-col justify-between">
              <div>
                <div className="flex gap-3">
                  <img 
                    src={item.product?.imageUrl || 'https://placehold.co/64x64?text=No+Image'} 
                    alt={item.product?.name} 
                    className="w-16 h-16 object-cover rounded-lg border border-slate-200 flex-shrink-0" 
                    onError={(e) => { e.target.src = 'https://placehold.co/64x64?text=No+Image'; }}
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1 mb-1">
                      <ShoppingBag className="w-3 h-3" /> Purchased
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">{item.product?.name}</h3>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Purchase Price:</span>
                    <span className="font-bold text-slate-900">
                      {formatPrice(item.product?.currentPrice, item.product?.currency)}
                    </span>
                  </div>
                  {item.targetPrice && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Your Target was:</span>
                      <span className="font-medium text-emerald-600">
                        {formatPrice(item.targetPrice, item.product?.currency)}
                      </span>
                    </div>
                  )}
                  {item.updatedAt && (
                    <div className="flex justify-between text-slate-400">
                      <span>Purchased on:</span>
                      <span>{formatDate(item.updatedAt)}</span>
                    </div>
                  )}
                </div>
              </div>

              {item.product?.productUrl && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <a
                    href={item.product.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center justify-center gap-1 py-1"
                  >
                    View Product Page <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
