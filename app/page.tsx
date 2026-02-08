'use client';

import { useState, useEffect, useMemo } from 'react';
import { Expense, Category } from '@/types';
import { storage } from '@/lib/storage';
import { calculateSummary, filterExpenses } from '@/lib/utils';
import { ExpenseForm } from '@/components/ExpenseForm';
import { ExpenseList } from '@/components/ExpenseList';
import { Dashboard } from '@/components/Dashboard';
import { FilterBar } from '@/components/FilterBar';
import { SpendingChart } from '@/components/SpendingChart';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ExportCloudModal } from '@/components/ExportCloudModal';

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExportCloudModalOpen, setIsExportCloudModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    category: 'All' as Category | 'All',
    searchTerm: '',
  });

  useEffect(() => {
    const loadedExpenses = storage.getExpenses();
    setExpenses(loadedExpenses);
    setIsLoading(false);
  }, []);

  const handleAddExpense = (expense: Expense) => {
    storage.addExpense(expense);
    setExpenses(storage.getExpenses());
    setIsAddModalOpen(false);
  };

  const handleEditExpense = (expense: Expense) => {
    storage.updateExpense(expense.id, expense);
    setExpenses(storage.getExpenses());
  };

  const handleDeleteExpense = (id: string) => {
    storage.deleteExpense(id);
    setExpenses(storage.getExpenses());
  };

  const handleResetFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      category: 'All',
      searchTerm: '',
    });
  };

  const filteredExpenses = useMemo(() => {
    return filterExpenses(
      expenses,
      filters.startDate,
      filters.endDate,
      filters.category,
      filters.searchTerm
    );
  }, [expenses, filters]);

  const sortedExpenses = useMemo(() => {
    return [...filteredExpenses].sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [filteredExpenses]);

  const summary = useMemo(() => calculateSummary(expenses), [expenses]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Expense Tracker</h1>
              <p className="mt-1 text-sm text-gray-600">
                Track and manage your personal finances
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => setIsExportCloudModalOpen(true)}
                disabled={expenses.length === 0}
              >
                <svg
                  className="w-5 h-5 mr-2 inline"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Export & Sync
              </Button>
              <Button onClick={() => setIsAddModalOpen(true)}>
                <svg
                  className="w-5 h-5 mr-2 inline"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Add Expense
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Dashboard summary={summary} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <SpendingChart summary={summary} />
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Total Expenses</span>
                <span className="text-sm font-semibold text-gray-900">
                  {expenses.length}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Categories</span>
                <span className="text-sm font-semibold text-gray-900">
                  {summary.categoryBreakdown.length}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-600">Filtered Results</span>
                <span className="text-sm font-semibold text-gray-900">
                  {filteredExpenses.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        <FilterBar
          startDate={filters.startDate}
          endDate={filters.endDate}
          category={filters.category}
          searchTerm={filters.searchTerm}
          onStartDateChange={(date) => setFilters({ ...filters, startDate: date })}
          onEndDateChange={(date) => setFilters({ ...filters, endDate: date })}
          onCategoryChange={(cat) => setFilters({ ...filters, category: cat })}
          onSearchChange={(term) => setFilters({ ...filters, searchTerm: term })}
          onReset={handleResetFilters}
        />

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Expenses {filteredExpenses.length !== expenses.length && `(${filteredExpenses.length})`}
            </h2>
          </div>
          <ExpenseList
            expenses={sortedExpenses}
            onEdit={handleEditExpense}
            onDelete={handleDeleteExpense}
          />
        </div>
      </main>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Expense"
      >
        <ExpenseForm
          onSubmit={handleAddExpense}
          onCancel={() => setIsAddModalOpen(false)}
        />
      </Modal>

      <ExportCloudModal
        isOpen={isExportCloudModalOpen}
        onClose={() => setIsExportCloudModalOpen(false)}
        expenses={expenses}
      />

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            Expense Tracker - Built with Next.js, TypeScript, and Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
