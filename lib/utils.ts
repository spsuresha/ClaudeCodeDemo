import { Expense, ExpenseSummary, Category } from '@/types';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const calculateSummary = (expenses: Expense[]): ExpenseSummary => {
  const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyExpenses = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
  });

  const monthlySpending = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const categoryTotals = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<Category, number>);

  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category: category as Category,
      amount,
      percentage: totalSpending > 0 ? (amount / totalSpending) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const topCategory = categoryBreakdown.length > 0
    ? { category: categoryBreakdown[0].category, amount: categoryBreakdown[0].amount }
    : null;

  return {
    totalSpending,
    monthlySpending,
    categoryBreakdown,
    topCategory,
  };
};

export const filterExpenses = (
  expenses: Expense[],
  startDate?: string,
  endDate?: string,
  category?: Category | 'All',
  searchTerm?: string
): Expense[] => {
  return expenses.filter(expense => {
    const expenseDate = new Date(expense.date);

    if (startDate && expenseDate < new Date(startDate)) return false;
    if (endDate && expenseDate > new Date(endDate)) return false;
    if (category && category !== 'All' && expense.category !== category) return false;
    if (searchTerm && !expense.description.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }

    return true;
  });
};

export const exportToCSV = (expenses: Expense[]): string => {
  const headers = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map(exp => [
    formatDate(exp.date),
    exp.category,
    exp.description,
    exp.amount.toString(),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
};

export const downloadCSV = (expenses: Expense[], filename: string = 'expenses.csv'): void => {
  const csvContent = exportToCSV(expenses);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const exportToJSON = (expenses: Expense[]): string => {
  return JSON.stringify(expenses, null, 2);
};

export const downloadJSON = (expenses: Expense[], filename: string = 'expenses.json'): void => {
  const jsonContent = exportToJSON(expenses);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
