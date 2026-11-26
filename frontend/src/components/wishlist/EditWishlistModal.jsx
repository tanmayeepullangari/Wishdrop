import React, { useState } from 'react';
import { formatPrice } from '../../utils/formatters';
import { X, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EditWishlistModal({ item, onClose, onSave }) {
  const product = item?.product;

  const [formData, setFormData] = useState({
    targetPrice: item?.targetPrice != null ? item.targetPrice : '',
    priority: item?.priority || 'MEDIUM',
    needType: item?.needType || 'WANT',
    urgency: item?.urgency || 'SOMEDAY',
    deadline: item?.deadline ? item.deadline.slice(0, 10) : '',
    personalNote: item?.personalNote || '',
  });

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        targetPrice: formData.targetPrice === '' ? null : Number(formData.targetPrice),
        priority: formData.priority,
        needType: formData.needType,
        urgency: formData.urgency,
        deadline: formData.urgency === 'CUSTOM_DATE' && formData.deadline ? formData.deadline : null,
        personalNote: formData.personalNote || null,
      });
      toast.success('Wishlist item updated successfully!');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update item');
    } finally {
      setSaving(false);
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
            <h3 className="text-lg font-bold text-slate-900">Edit Wishlist Preferences</h3>
            <p className="text-xs text-slate-500 mt-0.5">Update priority, target price, and tracking details</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Product Preview */}
        {product && (
          <div className="mx-5 mt-4 flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <img
              src={product.imageUrl || 'https://placehold.co/64x64?text=No+Image'}
              alt={product.name}
              className="w-14 h-14 object-cover rounded-lg border border-slate-200 flex-shrink-0"
              onError={e => { e.target.src = 'https://placehold.co/64x64?text=No+Image'; }}
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 line-clamp-1">{product.name}</p>
              <p className="text-base font-bold text-indigo-600 mt-0.5">
                Current: {formatPrice(product.currentPrice, product.currency)}
              </p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Target Price */}
          <div>
            <label className={labelClass}>Target Price ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder={product ? `Current: ${product.currentPrice}` : 'e.g. 50.00'}
              value={formData.targetPrice}
              onChange={e => setFormData({ ...formData, targetPrice: e.target.value })}
              className={inputClass}
            />
            <p className="text-xs text-slate-400 mt-1">Get notified when price drops at or below this target</p>
          </div>

          {/* Priority & Need Type */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Priority</label>
              <select
                value={formData.priority}
                onChange={e => setFormData({ ...formData, priority: e.target.value })}
                className={inputClass}
              >
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Need Type</label>
              <select
                value={formData.needType}
                onChange={e => setFormData({ ...formData, needType: e.target.value })}
                className={inputClass}
              >
                <option value="NEED">Need (Essential)</option>
                <option value="USEFUL">Useful</option>
                <option value="WANT">Want (Discretionary)</option>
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
              <option value="THIS_WEEK">This Week</option>
              <option value="THIS_MONTH">This Month</option>
              <option value="SOMEDAY">Someday / No Rush</option>
              <option value="CUSTOM_DATE">Custom Deadline Date</option>
            </select>
          </div>

          {/* Deadline if Custom Date */}
          {formData.urgency === 'CUSTOM_DATE' && (
            <div>
              <label className={labelClass}>Target Deadline</label>
              <input
                type="date"
                value={formData.deadline}
                onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                className={inputClass}
              />
            </div>
          )}

          {/* Personal Note */}
          <div>
            <label className={labelClass}>Personal Note (Optional)</label>
            <textarea
              rows={2}
              placeholder="e.g. Waiting for birthday sale"
              value={formData.personalNote}
              onChange={e => setFormData({ ...formData, personalNote: e.target.value })}
              className={inputClass}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 font-semibold text-sm shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
