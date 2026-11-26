import React from 'react';

export default function WishlistFilters({ currentFilter, onFilterChange }) {
  const filters = [
    { id: 'ALL', label: 'All Items' },
    { id: 'HIGH_PRIORITY', label: 'High Priority' },
    { id: 'NEED', label: 'Need' },
    { id: 'TARGET_REACHED', label: 'Target Reached' },
    { id: 'PRICE_DROPPED', label: 'Price Dropped' },
    { id: 'STALE', label: 'Stale' },
  ];

  return (
    <div className="flex overflow-x-auto pb-2 space-x-2 hide-scrollbar">
      {filters.map(f => (
        <button
          key={f.id}
          onClick={() => onFilterChange(f.id)}
          className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            currentFilter === f.id 
              ? 'bg-indigo-600 text-white' 
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
