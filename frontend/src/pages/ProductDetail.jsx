import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { productService } from '../services/product.service';
import { wishlistService } from '../services/wishlist.service';
import PriceHistoryChart from '../components/charts/PriceHistoryChart';
import PriceDisplay from '../components/product/PriceDisplay';
import LoadingSpinner from '../components/common/LoadingSpinner';
import WishDropScoreBadge from '../components/wishlist/WishDropScoreBadge';
import EditWishlistModal from '../components/wishlist/EditWishlistModal';
import { ExternalLink, Tag, ShieldCheck, Clock, FileText, CheckCircle2, Pencil } from 'lucide-react';
import { formatPrice, formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const wishlistId = searchParams.get('wishlistId') || searchParams.get('wishlist');
  
  const [product, setProduct] = useState(null);
  const [wishlistItem, setWishlistItem] = useState(null);
  const [priceData, setPriceData] = useState({ history: [], stats: null });
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const pData = await productService.getProduct(id);
        setProduct(pData);
        
        const pPrices = await productService.getProductPrices(id);
        if (pPrices) {
          setPriceData({
            history: pPrices.history || [],
            stats: pPrices.stats || null,
          });
        }
        
        if (wishlistId) {
          const wData = await wishlistService.getWishlistItem(wishlistId);
          setWishlistItem(wData);
        }
      } catch (error) {
        toast.error('Failed to load product details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, wishlistId]);

  if (loading) return <LoadingSpinner />;
  if (!product) return <div className="p-8 text-center text-slate-500 font-medium">Product not found</div>;

  const stats = priceData.stats;
  const history = priceData.history;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Product Overview Card */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-80 flex-shrink-0">
          <img
            src={product.imageUrl || 'https://placehold.co/300x300?text=No+Image'}
            alt={product.name}
            className="w-full h-72 object-cover rounded-xl border border-slate-200"
            onError={(e) => { e.target.src = 'https://placehold.co/300x300?text=No+Image'; }}
          />
        </div>

        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {product.source}
              </span>
              {product.brand && (
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  {product.brand}
                </span>
              )}
              {product.availability && (
                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {product.availability}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold text-slate-900 leading-snug">{product.name}</h1>
            {product.category && (
              <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" /> Category: {product.category}
              </p>
            )}

            <div className="mt-5">
              <PriceDisplay 
                currentPrice={product.currentPrice} 
                currency={product.currency} 
                targetPrice={wishlistItem?.targetPrice} 
              />
            </div>

            {/* Wishlist Tracking Metadata */}
            {wishlistItem && (
              <div className="mt-5 bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                <div className="flex flex-wrap gap-3 items-center">
                  <WishDropScoreBadge score={wishlistItem.wishDropScore || 0} />
                  <span className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-md">
                    Priority: {wishlistItem.priority}
                  </span>
                  <span className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-md">
                    Need: {wishlistItem.needType}
                  </span>
                  <span className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-md flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" /> Urgency: {wishlistItem.urgency}
                  </span>
                </div>

                {wishlistItem.deadline && (
                  <p className="text-xs text-amber-700 font-medium">
                    Deadline: {formatDate(wishlistItem.deadline)}
                  </p>
                )}

                {wishlistItem.personalNote && (
                  <div className="text-xs text-slate-600 flex items-start gap-1 bg-white p-2.5 rounded-lg border border-slate-200">
                    <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span><strong>Note:</strong> "{wishlistItem.personalNote}"</span>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-white border border-slate-200 px-2.5 py-1 rounded-md hover:bg-slate-50 transition-colors"
                  >
                    <Pencil className="w-3 h-3" /> Edit Tracking Preferences
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 pt-4 border-t border-slate-100">
            <a
              href={product.productUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 bg-indigo-600 text-white flex items-center justify-center py-2.5 px-4 rounded-xl hover:bg-indigo-700 font-medium transition-colors shadow-sm"
            >
              Buy on Retailer <ExternalLink className="ml-2 w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Analytics Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-center">
            <span className="text-xs font-medium text-slate-400 uppercase">Lowest Tracked</span>
            <p className="text-lg font-bold text-emerald-600 mt-1">{formatPrice(stats.lowestPrice, product.currency)}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-center">
            <span className="text-xs font-medium text-slate-400 uppercase">Highest Tracked</span>
            <p className="text-lg font-bold text-slate-800 mt-1">{formatPrice(stats.highestPrice, product.currency)}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-center">
            <span className="text-xs font-medium text-slate-400 uppercase">Average Price</span>
            <p className="text-lg font-bold text-slate-800 mt-1">{formatPrice(stats.averagePrice, product.currency)}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-center">
            <span className="text-xs font-medium text-slate-400 uppercase">Tracked Drop</span>
            <p className="text-lg font-bold text-indigo-600 mt-1">{stats.totalDropPercent ? `${stats.totalDropPercent.toFixed(1)}%` : '0%'}</p>
          </div>
        </div>
      )}

      {/* Price History Visualization */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Price Movement History</h2>
        <PriceHistoryChart 
          data={history} 
          targetPrice={wishlistItem?.targetPrice} 
        />
      </div>

      {showEditModal && wishlistItem && (
        <EditWishlistModal
          item={{ ...wishlistItem, product }}
          onClose={() => setShowEditModal(false)}
          onSave={async (updates) => {
            const updated = await wishlistService.updateWishlistItem(wishlistItem.id, updates);
            setWishlistItem(updated?.data || updated);
            setShowEditModal(false);
          }}
        />
      )}
    </div>
  );
}
