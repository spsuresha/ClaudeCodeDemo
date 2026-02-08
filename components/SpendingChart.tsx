'use client';

import type { FC } from 'react';
import { ExpenseSummary, CATEGORY_COLORS } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Card } from './ui/Card';

interface SpendingChartProps {
  summary: ExpenseSummary;
}

export const SpendingChart: FC<SpendingChartProps> = ({ summary }) => {
  const maxAmount = Math.max(...summary.categoryBreakdown.map(cat => cat.amount), 1);

  if (summary.categoryBreakdown.length === 0) {
    return (
      <Card title="Spending by Category">
        <p className="text-gray-500 text-center py-8">No data available</p>
      </Card>
    );
  }

  return (
    <Card title="Spending by Category">
      <div className="space-y-4">
        {summary.categoryBreakdown.map((item) => (
          <div key={item.category}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-700">{item.category}</span>
              <span className="text-sm text-gray-600">
                {formatCurrency(item.amount)} ({item.percentage.toFixed(1)}%)
              </span>
            </div>
            <div className="relative w-full h-8 bg-gray-100 rounded-lg overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full transition-all duration-500 ease-out flex items-center justify-end px-3"
                style={{
                  width: `${(item.amount / maxAmount) * 100}%`,
                  backgroundColor: CATEGORY_COLORS[item.category],
                  minWidth: item.amount > 0 ? '40px' : '0',
                }}
              >
                {item.amount > 0 && (
                  <span className="text-xs font-semibold text-white">
                    {item.percentage.toFixed(0)}%
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
