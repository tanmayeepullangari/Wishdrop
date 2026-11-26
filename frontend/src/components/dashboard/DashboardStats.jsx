import React from 'react';
import { Heart, TrendingDown, Target, AlertCircle, DollarSign, Sparkles } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';

export default function DashboardStats({ stats }) {
  const { 
    totalActive = 0, 
    recentPriceDrops = 0, 
    targetReached = 0, 
    highPriority = 0,
    staleItems = 0,
    estimatedValue = 0,
    potentialSavings = 0 
  } = stats || {};
  
  const cards = [
    { 
      label: 'Active Wishlist Items', 
      value: totalActive, 
      sub: `${highPriority} high priority`,
      icon: Heart, 
      color: 'text-indigo-600', 
      bg: 'bg-indigo-50' 
    },
    { 
      label: 'Recent Price Drops', 
      value: recentPriceDrops, 
      sub: 'Items dropped recently',
      icon: TrendingDown, 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50' 
    },
    { 
      label: 'Targets Reached', 
      value: targetReached, 
      sub: 'Ready to buy now',
      icon: Target, 
      color: 'text-green-600', 
      bg: 'bg-green-50' 
    },
    { 
      label: 'Potential Savings', 
      value: formatPrice(potentialSavings), 
      sub: `Portfolio: ${formatPrice(estimatedValue)}`,
      icon: DollarSign, 
      color: 'text-amber-600', 
      bg: 'bg-amber-50' 
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c, i) => (
        <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{c.label}</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{c.value}</p>
            {c.sub && <p className="text-xs text-slate-500 mt-0.5">{c.sub}</p>}
          </div>
          <div className={`p-3.5 rounded-xl ${c.bg}`}>
            <c.icon className={`h-6 w-6 ${c.color}`} />
          </div>
        </div>
      ))}
    </div>
  );
}
