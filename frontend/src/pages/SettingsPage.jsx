import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { settingsService } from '../services/settings.service';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user } = useAuth();
  const { fetchNotifications } = useNotifications();
  const [formData, setFormData] = useState({
    monthlyBudget: '',
    dropThresholdPercent: 10,
    emailNotificationsEnabled: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsService.getSettings()
      .then((res) => {
        const data = res?.data || res;
        if (data) {
          setFormData({
            monthlyBudget: data.monthlyBudget ?? '',
            dropThresholdPercent: data.dropThresholdPercent ?? 10,
            emailNotificationsEnabled: data.emailNotificationsEnabled ?? false
          });
        }
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        monthlyBudget: formData.monthlyBudget === '' ? null : Number(formData.monthlyBudget),
        dropThresholdPercent: Number(formData.dropThresholdPercent),
        emailNotificationsEnabled: Boolean(formData.emailNotificationsEnabled)
      };
      const res = await settingsService.updateSettings(payload);
      const alertsCreated = res?.alertsCreated || 0;
      await fetchNotifications();
      if (alertsCreated > 0) {
        toast.success(
          alertsCreated === 1
            ? 'Settings saved. 1 product is now over your drop threshold.'
            : `Settings saved. ${alertsCreated} products are now over your drop threshold.`
        );
      } else {
        toast.success('Settings saved and notifications updated!');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings & Preferences</h1>
        <p className="text-sm text-slate-500 mt-1">Configure your alert thresholds, budgets, and profile.</p>
      </div>
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Account Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Full Name</label>
            <input 
              type="text" 
              disabled 
              value={user?.name || ''} 
              className="block w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600 text-sm" 
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Email Address</label>
            <input 
              type="email" 
              disabled 
              value={user?.email || ''} 
              className="block w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600 text-sm" 
            />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-6">
        <h2 className="text-base font-semibold text-slate-900">Tracking & Budget Preferences</h2>
        
        <div>
          <label className="block text-sm font-medium text-slate-700">Monthly Shopping Budget ($)</label>
          <input 
            type="number" 
            step="0.01" 
            min="0"
            placeholder="e.g. 500" 
            value={formData.monthlyBudget} 
            onChange={e => setFormData({ ...formData, monthlyBudget: e.target.value })} 
            className="mt-1 block w-full px-3 py-2 border border-slate-200 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm outline-none" 
          />
          <p className="mt-1 text-xs text-slate-400">Used on your Dashboard to display your budget utilization vs current wishlist value.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Significant Price Drop Threshold (%)</label>
          <div className="flex items-center gap-4 mt-1">
            <input 
              type="range" 
              min="1" 
              max="50" 
              value={formData.dropThresholdPercent} 
              onChange={e => setFormData({ ...formData, dropThresholdPercent: e.target.value })} 
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" 
            />
            <span className="w-16 text-right font-bold text-indigo-600 text-sm">
              {formData.dropThresholdPercent}%
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">You will receive an in-app alert when a product drops by this amount or more.</p>
        </div>

        <div className="flex items-start pt-2">
          <input 
            type="checkbox" 
            id="emailNotif" 
            checked={formData.emailNotificationsEnabled} 
            onChange={e => setFormData({ ...formData, emailNotificationsEnabled: e.target.checked })} 
            className="mt-1 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded" 
          />
          <label htmlFor="emailNotif" className="ml-2.5 block text-sm text-slate-700 leading-snug">
            <span className="font-medium text-slate-900">Email Alerts</span>
            <span className="block text-xs text-slate-500 mt-0.5">Receive instant email digests when target prices are reached or major price drops occur.</span>
          </label>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button 
            type="submit" 
            disabled={saving} 
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 font-semibold text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}
