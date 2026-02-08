export type Category = 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';

export interface Expense {
  id: string;
  date: string;
  amount: number;
  category: Category;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseFormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

export interface FilterOptions {
  startDate?: string;
  endDate?: string;
  category?: Category | 'All';
  searchTerm?: string;
}

export interface ExpenseSummary {
  totalSpending: number;
  monthlySpending: number;
  categoryBreakdown: {
    category: Category;
    amount: number;
    percentage: number;
  }[];
  topCategory: {
    category: Category;
    amount: number;
  } | null;
}

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other'
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#10b981',
  Transportation: '#3b82f6',
  Entertainment: '#8b5cf6',
  Shopping: '#f59e0b',
  Bills: '#ef4444',
  Other: '#6b7280'
};

export type ExportFormat = 'csv' | 'json' | 'pdf' | 'excel';
export type ExportDestination = 'download' | 'email' | 'google-sheets' | 'dropbox' | 'onedrive' | 'google-drive';
export type ExportTemplate = 'standard' | 'tax-report' | 'monthly-summary' | 'category-analysis';

export interface ExportHistory {
  id: string;
  timestamp: string;
  format: ExportFormat;
  destination: ExportDestination;
  template: ExportTemplate;
  recordCount: number;
  status: 'completed' | 'pending' | 'failed';
  fileSize?: string;
}

export interface ExportSchedule {
  id: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  format: ExportFormat;
  destination: ExportDestination;
  template: ExportTemplate;
  enabled: boolean;
  nextRun: string;
}
