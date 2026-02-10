import { ExportHistory, ExportSchedule } from '@/types';

const EXPORT_HISTORY_KEY = 'expense-tracker-export-history';
const EXPORT_SCHEDULE_KEY = 'expense-tracker-export-schedules';

export const exportHistoryStorage = {
  getHistory: (): ExportHistory[] => {
    if (typeof window === 'undefined') return [];

    try {
      const data = localStorage.getItem(EXPORT_HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading export history:', error);
      return [];
    }
  },

  addHistory: (history: ExportHistory): void => {
    const histories = exportHistoryStorage.getHistory();
    histories.unshift(history);

    if (histories.length > 50) {
      histories.pop();
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(EXPORT_HISTORY_KEY, JSON.stringify(histories));
    }
  },

  clearHistory: (): void => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(EXPORT_HISTORY_KEY);
    }
  },

  getSchedules: (): ExportSchedule[] => {
    if (typeof window === 'undefined') return [];

    try {
      const data = localStorage.getItem(EXPORT_SCHEDULE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading export schedules:', error);
      return [];
    }
  },

  addSchedule: (schedule: ExportSchedule): void => {
    const schedules = exportHistoryStorage.getSchedules();
    schedules.push(schedule);

    if (typeof window !== 'undefined') {
      localStorage.setItem(EXPORT_SCHEDULE_KEY, JSON.stringify(schedules));
    }
  },

  updateSchedule: (id: string, updates: Partial<ExportSchedule>): void => {
    const schedules = exportHistoryStorage.getSchedules();
    const index = schedules.findIndex(s => s.id === id);

    if (index !== -1) {
      schedules[index] = { ...schedules[index], ...updates };

      if (typeof window !== 'undefined') {
        localStorage.setItem(EXPORT_SCHEDULE_KEY, JSON.stringify(schedules));
      }
    }
  },

  deleteSchedule: (id: string): void => {
    const schedules = exportHistoryStorage.getSchedules();
    const filtered = schedules.filter(s => s.id !== id);

    if (typeof window !== 'undefined') {
      localStorage.setItem(EXPORT_SCHEDULE_KEY, JSON.stringify(filtered));
    }
  }
};

export const generateShareableLink = (expenseCount: number): string => {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const token = Math.random().toString(36).substring(2, 15);
  return `${baseUrl}/shared/expenses/${token}`;
};

export const generateQRCode = (link: string): string => {
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(link)}`;
};
