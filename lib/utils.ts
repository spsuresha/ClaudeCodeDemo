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

export const exportToPDF = (expenses: Expense[]): string => {
  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Expense Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; }
    h1 { color: #2563eb; border-bottom: 3px solid #2563eb; padding-bottom: 10px; }
    .summary { background: #f3f4f6; padding: 15px; margin: 20px 0; border-radius: 5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th { background: #2563eb; color: white; padding: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
    tr:nth-child(even) { background: #f9fafb; }
    .total { font-weight: bold; font-size: 1.1em; margin-top: 20px; text-align: right; }
    .footer { margin-top: 40px; text-align: center; color: #6b7280; font-size: 0.9em; }
  </style>
</head>
<body>
  <h1>Expense Report</h1>
  <div class="summary">
    <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
    <p><strong>Total Expenses:</strong> ${expenses.length}</p>
    <p><strong>Total Amount:</strong> ${formatCurrency(totalAmount)}</p>
  </div>
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Description</th>
        <th>Amount</th>
      </tr>
    </thead>
    <tbody>
      ${expenses.map(exp => `
        <tr>
          <td>${formatDate(exp.date)}</td>
          <td>${exp.category}</td>
          <td>${exp.description}</td>
          <td>${formatCurrency(exp.amount)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
  <div class="total">
    Total: ${formatCurrency(totalAmount)}
  </div>
  <div class="footer">
    <p>Expense Tracker Report - Generated from Next.js Application</p>
  </div>
</body>
</html>
  `;

  return htmlContent;
};

export const downloadPDF = (expenses: Expense[], filename: string = 'expenses.pdf'): void => {
  const htmlContent = exportToPDF(expenses);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const printWindow = window.open(url, '_blank');
  if (printWindow) {
    printWindow.onload = () => {
      printWindow.print();
    };
  }
};
