import { create } from 'zustand';

interface PeriodState {
  period: string;
  setPeriod: (period: string) => void;
  nextMonth: () => void;
  previousMonth: () => void;
}

function getCurrentPeriod(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function advanceMonth(period: string, direction: 1 | -1): string {
  const [yearStr, monthStr] = period.split('-');
  let year = parseInt(yearStr, 10);
  let month = parseInt(monthStr, 10) + direction;

  if (month > 12) {
    month = 1;
    year += 1;
  } else if (month < 1) {
    month = 12;
    year -= 1;
  }

  return `${year}-${String(month).padStart(2, '0')}`;
}

export const usePeriodStore = create<PeriodState>((set) => ({
  period: getCurrentPeriod(),

  setPeriod: (period) => set({ period }),

  nextMonth: () =>
    set((state) => ({
      period: advanceMonth(state.period, 1),
    })),

  previousMonth: () =>
    set((state) => ({
      period: advanceMonth(state.period, -1),
    })),
}));
