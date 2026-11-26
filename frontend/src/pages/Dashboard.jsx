import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboard.service';
import DashboardStats from '../components/dashboard/DashboardStats';
import WishlistCard from '../components/wishlist/WishlistCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Flame, TrendingDown, Target, Clock, AlertCircle, RefreshCw } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist';
import toast from 'react-hot-toast';

const Section = ({ title, icon: Icon, items, color, archiveItem, markPurchased }) => {
  if (!items || items.length === 0) return null;
  return (
    <div className="mt-8">
      <div className="flex items-center mb-4">
        <Icon className={`h-6 w-6 mr-2 ${color}`} />
        <h2 className="text-lg font-bold text-slate-900">{title} ({items.length})</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <WishlistCard key={item.id} item={item} onArchive={archiveItem} onPurchased={markPurchased} />
        ))}
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingPrices, setCheckingPrices] = useState(false);
  const [error, setError] = useState(null);
  const { archiveItem, markPurchased } = useWishlist();

  const fetchDashboard = async () => {
    try {
      const summary = await dashboardService.getDashboardSummary();
      const priority = await dashboardService.getPriorityPicks();
      const drops = await dashboardService.getRecentPriceDrops();
      const target = await dashboardService.getTargetReached();
      const almost = await dashboardService.getAlmostAtTarget();
      const stale = await dashboardService.getStaleItems();
      setData({ 
        summary: summary?.data || summary, 
        priority: Array.isArray(priority) ? priority : priority?.data || [], 
        drops: Array.isArray(drops) ? drops : drops?.data || [], 
        target: Array.isArray(target) ? target : target?.data || [], 
        almost: Array.isArray(almost) ? almost : almost?.data || [], 
        stale: Array.isArray(stale) ? stale : stale?.data || [] 
      });
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleManualPriceCheck = async () => {
    setCheckingPrices(true);
    try {
      await dashboardService.triggerPriceCheck();
      toast.success('Price check completed! Wishlist & price histories updated ');
      await fetchDashboard();
    } catch (err) {
      toast.error('Failed to trigger price check');
    } finally {
      setCheckingPrices(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time price movements and priority items from your wishlist.
          </p>
        </div>
        <button
          onClick={handleManualPriceCheck}
          disabled={checkingPrices}
          className="bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-600 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center gap-2 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 text-indigo-600 {checkingPrices ? 'animate-spin' : ''}`} />
          {checkingPrices ? 'Checking Prices...' : 'Check Prices Now'}
        </button>
      </div>

      <DashboardStats stats={data.summary} />
      <Section title="Target Reached" icon={Target} items={data.target} color="text-emerald-500" archiveItem={archiveItem} markPurchased={markPurchased} />
      <Section title="Priority Picks" icon={Flame} items={data.priority} color="text-red-500" archiveItem={archiveItem} markPurchased={markPurchased} />
      <Section title="Recent Price Drops" icon={TrendingDown} items={data.drops} color="text-emerald-500" archiveItem={archiveItem} markPurchased={markPurchased} />
      <Section title="Almost at Target" icon={Clock} items={data.almost} color="text-amber-500" archiveItem={archiveItem} markPurchased={markPurchased} />
      <Section title="Review Needed (Stale)" icon={AlertCircle} items={data.stale} color="text-slate-500" archiveItem={archiveItem} markPurchased={markPurchased} />
    </div>
  );
}
