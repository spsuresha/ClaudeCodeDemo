'use client';

import type { FC } from 'react';
import { Category, CATEGORIES } from '@/types';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';

interface FilterBarProps {
  startDate: string;
  endDate: string;
  category: Category | 'All';
  searchTerm: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onCategoryChange: (category: Category | 'All') => void;
  onSearchChange: (term: string) => void;
  onReset: () => void;
}

export const FilterBar: FC<FilterBarProps> = ({
  startDate,
  endDate,
  category,
  searchTerm,
  onStartDateChange,
  onEndDateChange,
  onCategoryChange,
  onSearchChange,
  onReset,
}) => {
  const categoryOptions = [
    { value: 'All', label: 'All Categories' },
    ...CATEGORIES.map(cat => ({ value: cat, label: cat })),
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        <Button variant="ghost" size="sm" onClick={onReset}>
          Reset
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Input
          type="date"
          label="Start Date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
        />

        <Input
          type="date"
          label="End Date"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
        />

        <Select
          label="Category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as Category | 'All')}
          options={categoryOptions}
        />

        <div className="relative">
          <Input
            type="text"
            label="Search"
            placeholder="Search description..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
