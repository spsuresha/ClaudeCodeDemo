'use client';

import type { FC } from 'react';
import { ExpenseSummary } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Card } from './ui/Card';

interface DashboardProps {
  summary: ExpenseSummary;
}

export const Dashboard: FC<DashboardProps> = ({ summary }) => {
  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Spending</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatCurrency(summary.totalSpending)}
            </p>
          </div>
          <div className="p-3 bg-blue-100 rounded-full">
            <svg
              className="w-8 h-8 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{currentMonth}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatCurrency(summary.monthlySpending)}
            </p>
          </div>
          <div className="p-3 bg-green-100 rounded-full">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Top Category</p>
            {summary.topCategory ? (
              <>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {summary.topCategory.category}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {formatCurrency(summary.topCategory.amount)}
                </p>
              </>
            ) : (
              <p className="text-2xl font-bold text-gray-400 mt-2">No data</p>
            )}
          </div>
          <div className="p-3 bg-purple-100 rounded-full">
            <svg
              className="w-8 h-8 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
        </div>
      </Card>
    </div>
  );
};
