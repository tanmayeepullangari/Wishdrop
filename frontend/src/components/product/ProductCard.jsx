import React from 'react';
import { formatPrice } from '../../utils/formatters';

export default function ProductCard({ product, onAdd }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full">
      <img src={product.imageUrl || 'https://via.placeholder.com/200'} alt={product.name} className="w-full h-48 object-cover" />
      <div className="p-4 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">{product.source}</span>
        </div>
        <h3 className="text-sm font-medium text-slate-900 line-clamp-2 mb-2 flex-1">{product.name}</h3>
        <div className="text-xl font-bold text-slate-900 mb-4">{formatPrice(product.currentPrice, product.currency)}</div>
        <button onClick={() => onAdd(product)} className="w-full bg-indigo-600 text-white text-sm font-medium py-2 rounded-md hover:bg-indigo-700">
          Add to Wishlist
        </button>
      </div>
    </div>
  );
}
