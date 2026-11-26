import React from 'react';

export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="text-center p-8 bg-white rounded-xl shadow-sm border border-slate-100">
      {Icon && <Icon className="mx-auto h-12 w-12 text-slate-400" />}
      <h3 className="mt-2 text-sm font-medium text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-6">
          <button
            onClick={onAction}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
