import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice, formatRelativeTime, daysUntil } from '../../utils/formatters';
import { getPriorityColor, getNeedTypeColor } from '../../utils/scoreHelpers';
import WishDropScoreBadge from './WishDropScoreBadge';
import { Archive, ShoppingBag, ExternalLink, TrendingDown, Target, Pencil } from 'lucide-react';

export default function WishlistCard({ item, onArchive, onPurchased, onDelete, onUpdate, onEdit }) {
  const product = item.product;
  const isTargetReached = item.targetReached;
  const isStale = !isTargetReached && item.priceDrop === null || item.priceDrop < 5;

  const pctFromTarget = item.targetPrice && product
    ? (((product.currentPrice - item.targetPrice) / item.targetPrice) * 100).toFixed(1)
    : null;

  const deadlineDays = item.deadline ? daysUntil(item.deadline) : null;

  return (
    <div className={`relative flex flex-col bg-white rounded-xl shadow-sm border p-4 transition-all hover:shadow-md
      ${isTargetReached ? 'border-emerald-400' : 'border-slate-100'}`}>

      {/* Target Reached Banner */}
      {isTargetReached && (
        <div className="absolute top-0 left-0 right-0 bg-emerald-500 text-white text-xs font-bold text-center py-1 rounded-t-xl">
          🎯 Target Reached!
        </div>
      )}

      {/* Product Info */}
      <div className={`flex gap-3 ${isTargetReached ? 'mt-6' : 'mt-0'}`}>
        <img
          src={product?.imageUrl || 'https://placehold.co/80x80?text=No+Image'}
          alt={product?.name}
          className="w-20 h-20 object-cover rounded-lg border border-slate-200 flex-shrink-0"
          onError={e => { e.target.src = 'https://placehold.co/80x80?text=No+Image'; }}
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">{product?.name}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{product?.brand || product?.source}</p>

          {/* Price */}
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-lg font-bold text-slate-900">
              {formatPrice(product?.currentPrice, product?.currency)}
            </span>
            {item.priceDrop > 0 && (
              <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                <TrendingDown className="h-3 w-3 mr-0.5" />
                {item.priceDrop.toFixed(1)}% drop
              </span>
            )}
          </div>

          {/* Target price */}
          {item.targetPrice && (
            <div className="flex items-center gap-1 mt-1">
              <Target className="h-3 w-3 text-slate-400" />
              <span className="text-xs text-slate-500">
                Target: {formatPrice(item.targetPrice, product?.currency)}
                {pctFromTarget > 0 && (
                  <span className="text-amber-600 ml-1">({pctFromTarget}% above)</span>
                )}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(item.priority)}`}>
          {item.priority}
        </span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getNeedTypeColor(item.needType)}`}>
          {item.needType}
        </span>
        <WishDropScoreBadge score={item.wishDropScore || 0} />
      </div>

      {/* Deadline warning */}
      {deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= 7 && (
        <div className="mt-2 text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded">
          Deadline in {deadlineDays} day{deadlineDays !== 1 ? 's' : ''}
        </div>
      )}

      {/* Personal note */}
      {item.personalNote && (
        <p className="mt-2 text-xs text-slate-500 italic line-clamp-1">"{item.personalNote}"</p>
      )}

      {/* Last checked */}
      {item.lastCheckedAt && (
        <p className="mt-1 text-xs text-slate-400">
          Checked {formatRelativeTime(item.lastCheckedAt)}
        </p>
      )}

      {/* Action buttons */}
      <div className="mt-3 pt-3 flex gap-2 border-t border-slate-100">
        <a
          href={product?.productUrl}
          target="_blank"
          rel="noreferrer"
          className="flex-1 bg-indigo-600 text-white text-center text-sm py-2 rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-1 transition-colors"
        >
          Buy Now <ExternalLink className="h-3 w-3" />
        </a>
        <Link
          to={`/products/${product?.id}?wishlistId=${item.id}`}
          className="flex-1 bg-slate-100 text-slate-700 text-center text-sm py-2 rounded-lg hover:bg-slate-200 flex items-center justify-center transition-colors"
        >
          Details
        </Link>
        {onEdit && (
          <button
            onClick={() => onEdit(item)}
            title="Edit preferences"
            className="p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <Pencil className="h-4 w-4" />
          </button>
        )}
        {onArchive && (
          <button
            onClick={() => onArchive(item.id)}
            title="Archive"
            className="p-2 text-slate-400 hover:text-slate-700 bg-slate-50 rounded-lg transition-colors"
          >
            <Archive className="h-4 w-4" />
          </button>
        )}
        {onPurchased && (
          <button
            onClick={() => onPurchased(item.id)}
            title="Mark Purchased"
            className="p-2 text-slate-400 hover:text-emerald-600 bg-slate-50 rounded-lg transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
