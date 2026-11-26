import React from 'react';
import { formatPrice } from '../../utils/formatters';

export default function PriceDisplay({ currentPrice, currency, previousPrice, targetPrice }) {
  const dropAmount = previousPrice ? previousPrice - currentPrice : 0;
  const dropPercent = previousPrice ? (dropAmount / previousPrice) * 100 : 0;

  return (
    <div>
      <div className="flex items-end space-x-2">
        <span className="text-3xl font-extrabold text-slate-900">{formatPrice(currentPrice, currency)}</span>
        {previousPrice && dropAmount > 0 && (
          <span className="text-sm font-medium text-emerald-600 mb-1">
            ↓ {dropPercent.toFixed(1)}%
          </span>
        )}
      </div>
      {previousPrice && dropAmount > 0 && (
        <div className="text-sm text-slate-500 mt-1 line-through">
          {formatPrice(previousPrice, currency)}
        </div>
      )}
      {targetPrice && (
        <div className="mt-2 inline-block px-2 py-1 bg-amber-100 text-amber-800 text-xs font-medium rounded">
          Target: {formatPrice(targetPrice, currency)}
        </div>
      )}
    </div>
  );
}
