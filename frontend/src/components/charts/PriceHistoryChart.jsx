import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { formatDate, formatPrice } from '../../utils/formatters';

export default function PriceHistoryChart({ data, targetPrice }) {
  if (!data || data.length === 0) {
    return <div className="p-8 text-center text-slate-400 font-medium bg-slate-50 rounded-xl">No price history available yet</div>;
  }

  // Format data for Recharts, supporting recordedAt or date field
  const formattedData = data.map((d) => ({
    date: formatDate(d.recordedAt || d.date || new Date()),
    price: Number(d.price),
    currency: d.currency || 'USD'
  }));

  return (
    <div className="space-y-2">
      {data.length === 1 && (
        <p className="text-xs text-slate-500 italic">
          Only 1 price record logged. WishDrop scheduler will automatically populate points as it tracks price changes over time.
        </p>
      )}
      <div className="h-72 w-full pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={formattedData} margin={{ top: 10, right: 25, bottom: 10, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12, fill: '#64748b' }} 
              tickLine={false} 
              axisLine={{ stroke: '#cbd5e1' }} 
            />
            <YAxis 
              tick={{ fontSize: 12, fill: '#64748b' }} 
              tickFormatter={(val) => `$${val}`} 
              tickLine={false} 
              axisLine={{ stroke: '#cbd5e1' }} 
              domain={['dataMin - 10', 'dataMax + 10']}
            />
            <Tooltip 
              formatter={(value, name, props) => [formatPrice(value, props.payload.currency), 'Price']} 
              contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              labelStyle={{ color: '#0f172a', fontWeight: 'bold' }} 
            />
            {targetPrice && (
              <ReferenceLine 
                y={targetPrice} 
                stroke="#f59e0b" 
                strokeDasharray="4 4" 
                strokeWidth={1.5}
                label={{ position: 'top', value: `Target ($${targetPrice})`, fill: '#d97706', fontSize: 12, fontWeight: 600 }} 
              />
            )}
            <Line 
              type="monotone" 
              dataKey="price" 
              stroke="#4f46e5" 
              strokeWidth={3} 
              dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }} 
              activeDot={{ r: 6, fill: '#4338ca' }} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
