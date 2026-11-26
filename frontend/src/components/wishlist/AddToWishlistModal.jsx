import React, { useState } from 'react';
import { wishlistService } from '../../services/wishlist.service';
import { formatPrice } from '../../utils/formatters';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export default function AddToWishlistModal({ product, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    targetPrice: '',
    priority: 'MEDIUM',
    needType: 'WANT',
    urgency: 'SOMEDAY',
    deadline: '',
    personalNote: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Build productData matching backend schema expectations
      const productData = {
        name: product.name,
        brand: product.brand || null,
        category: product.category || null,
        imageUrl: product.imageUrl || null,
        productUrl: product.productUrl,
        source: product.source,
        externalId: product.externalId,
        currentPrice: product.currentPrice,
        currency: product.currency || 'USD',
        availability: product.availability || null,
        description: product.description || null,
      };

      await wishlistService.addToWishlist({
        productData,
        targetPrice: formData.targetPrice ? Number(formData.targetPrice) : null,
        priority: formData.priority,
        needType: formData.needType,
        urgency: formData.urgency,
        deadline: formData.urgency === 'CUSTOM_DATE' && formData.deadline ? formData.deadline : null,
        personalNote: formData.personalNote || null,
      });

      toast.success('Added to wishlist! ');
      onSuccess?.();
      onClose();
    } catch (error) {
      const msg = error.response?.data?.error || error.message || 'Failed to add item';
      if (msg.includes('already in your wishlist')) {
        toast.error('This product is already in your wishlist!');
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none';
  const labelClass = 'block text-sm font-medium text-slate-700';

  return (
    <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Add to Wishlist</h3>
            <p className="text-xs text-slate-500 mt-0.5">Set your preferences for this product</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Product Preview */}
        <div className="mx-5 mt-4 flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <img
            src={product.imageUrl || 'https://placehold.co/64x64?text=No+Image'}
            alt={product.name}
            className="w-14 h-14 object-cover rounded-lg border border-slate-200 flex-shrink-0"
            onError={e => { e.target.src = 'https://placehold.co/64x64?text=No+Image'; }}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 line-clamp-2">{product.name}</p>
            <p className="text-lg font-bold text-indigo-600 mt-0.5">
              {formatPrice(product.currentPrice, product.currency)}
            </p>
            <span className="text-xs text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">{product.source}</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Target Price */}
          <div>
            <label className={labelClass}>
              Target Price <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.targetPrice}
              onChange={e => setFormData({ ...formData, targetPrice: e.target.value })}
              placeholder={`e.g. ${(product.currentPrice * 0.85).toFixed(2)}`}
              className={inputClass}
            />
            <p className="text-xs text-slate-400 mt-0.5">We'll notify you when the price hits this amount</p>
          </div>

          {/* Priority + Need Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Priority</label>
              <select
                value={formData.priority}
                onChange={e => setFormData({ ...formData, priority: e.target.value })}
                className={inputClass}
              >
                <option value="HIGH"> High</option>
                <option value="MEDIUM"> Medium</option>
                <option value="LOW"> Low</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>This item is a...</label>
              <select
                value={formData.needType}
                onChange={e => setFormData({ ...formData, needType: e.target.value })}
                className={inputClass}
              >
                <option value="NEED"> Need</option>
                <option value="USEFUL"> Useful</option>
                <option value="WANT"> Want</option>
              </select>
            </div>
          </div>

          {/* Urgency */}
          <div>
            <label className={labelClass}>Urgency</label>
            <select
              value={formData.urgency}
              onChange={e => setFormData({ ...formData, urgency: e.target.value })}
              className={inputClass}
            >
              <option value="THIS_WEEK"> This Week</option>
              <option value="THIS_MONTH"> This Month</option>
              <option value="SOMEDAY"> Someday</option>
              <option value="CUSTOM_DATE"> Custom Deadline</option>
            </select>
          </div>

          {/* Deadline (conditional) */}
          {formData.urgency === 'CUSTOM_DATE' && (
            <div>
              <label className={labelClass}>Deadline</label>
              <input
                type="date"
                value={formData.deadline}
                onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                className={inputClass}
              />
            </div>
          )}

          {/* Personal Note */}
          <div>
            <label className={labelClass}>
              Personal Note <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={formData.personalNote}
              onChange={e => setFormData({ ...formData, personalNote: e.target.value })}
              className={inputClass}
              rows={2}
              placeholder='e.g. "Need this for college" or "Waiting for sale"'
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors"
            >
              {loading ? 'Adding...' : ' Save to Wishlist'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
