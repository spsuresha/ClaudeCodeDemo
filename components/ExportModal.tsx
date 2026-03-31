'use client';

import type { FC } from 'react';
import { useState, useMemo } from 'react';
import { Expense, Category, CATEGORIES } from '@/types';
import { filterExpenses, downloadCSV, downloadJSON, downloadPDF, formatCurrency, formatDate } from '@/lib/utils';
import { Modal } from './ui/Modal';
import { Input } from './ui/Input';
import { Button } from './ui/Button';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type ExportFormat = 'csv' | 'json' | 'pdf';

export const ExportModal: FC<ExportModalProps> = ({ isOpen, onClose, expenses }) => {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState('expenses');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const filteredData = useMemo(() => {
    let filtered = expenses;

    if (startDate || endDate) {
      filtered = filterExpenses(filtered, startDate, endDate);
    }

    if (selectedCategories.length > 0) {
      filtered = filtered.filter(exp => selectedCategories.includes(exp.category));
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, startDate, endDate, selectedCategories]);

  const totalAmount = useMemo(() => {
    return filteredData.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredData]);

  const handleCategoryToggle = (category: Category) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleSelectAllCategories = () => {
    if (selectedCategories.length === CATEGORIES.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories([...CATEGORIES]);
    }
  };

  const handleExport = async () => {
    if (filteredData.length === 0) {
      alert('No data to export with current filters');
      return;
    }

    setIsExporting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const fullFilename = `${filename}.${format}`;

      switch (format) {
        case 'csv':
          downloadCSV(filteredData, fullFilename);
          break;
        case 'json':
          downloadJSON(filteredData, fullFilename);
          break;
        case 'pdf':
          downloadPDF(filteredData, fullFilename);
          break;
      }

      setTimeout(() => {
        setIsExporting(false);
        onClose();
      }, 300);
    } catch (error) {
      console.error('Export failed:', error);
      setIsExporting(false);
      alert('Export failed. Please try again.');
    }
  };

  const handleReset = () => {
    setFormat('csv');
    setFilename('expenses');
    setStartDate('');
    setEndDate('');
    setSelectedCategories([]);
    setShowPreview(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Data">
      <div className="space-y-6">
        {/* Export Format Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Export Format
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['csv', 'json', 'pdf'] as ExportFormat[]).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setFormat(fmt)}
                className={`p-3 border-2 rounded-lg text-center font-medium transition-all ${
                  format === fmt
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <div className="text-lg uppercase">{fmt}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Filename Input */}
        <Input
          label="Filename"
          value={filename}
          onChange={(e) => setFilename(e.target.value)}
          placeholder="Enter filename"
        />

        {/* Date Range Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date Range (Optional)
          </label>
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="date"
              label="Start Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              type="date"
              label="End Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Categories (Optional)
            </label>
            <button
              onClick={handleSelectAllCategories}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              {selectedCategories.length === CATEGORIES.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((category) => (
              <label
                key={category}
                className="flex items-center space-x-2 p-2 border rounded hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => handleCategoryToggle(category)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-sm text-gray-700">{category}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Export Summary */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">Export Summary</h4>
          <div className="space-y-1 text-sm text-blue-800">
            <p><strong>Records to export:</strong> {filteredData.length}</p>
            <p><strong>Total amount:</strong> {formatCurrency(totalAmount)}</p>
            <p><strong>Format:</strong> {format.toUpperCase()}</p>
            <p><strong>Filename:</strong> {filename}.{format}</p>
          </div>
        </div>

        {/* Preview Toggle */}
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="w-full text-blue-600 hover:text-blue-700 font-medium text-sm"
        >
          {showPreview ? '▼ Hide Preview' : '▶ Show Preview'}
        </button>

        {/* Preview Table */}
        {showPreview && (
          <div className="border rounded-lg overflow-hidden">
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Date</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Category</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-700">Description</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-700">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-8 text-center text-gray-500">
                        No data to preview with current filters
                      </td>
                    </tr>
                  ) : (
                    filteredData.slice(0, 10).map((expense) => (
                      <tr key={expense.id} className="border-t border-gray-100">
                        <td className="px-3 py-2 text-gray-700">{formatDate(expense.date)}</td>
                        <td className="px-3 py-2 text-gray-700">{expense.category}</td>
                        <td className="px-3 py-2 text-gray-700 truncate max-w-[150px]">
                          {expense.description}
                        </td>
                        <td className="px-3 py-2 text-right text-gray-700">
                          {formatCurrency(expense.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {filteredData.length > 10 && (
              <div className="bg-gray-50 px-3 py-2 text-xs text-gray-600 text-center">
                Showing 10 of {filteredData.length} records
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <Button
            onClick={handleExport}
            disabled={isExporting || filteredData.length === 0}
            className="flex-1"
          >
            {isExporting ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-2 inline" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Exporting...
              </>
            ) : (
              `Export ${filteredData.length} Records`
            )}
          </Button>
          <Button variant="secondary" onClick={handleReset}>
            Reset
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
};
