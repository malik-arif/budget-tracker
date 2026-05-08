import { create } from 'zustand';
import type { TransactionFilter } from '@/types/domain';

interface FilterState {
  filter: TransactionFilter;
  setFilter: (filter: Partial<TransactionFilter>) => void;
  setType: (type: 'income' | 'expense' | undefined) => void;
  setCategoryId: (categoryId: string | undefined) => void;
  setDateRange: (dateFrom: string | undefined, dateTo: string | undefined) => void;
  setSearchQuery: (query: string | undefined) => void;
  clearFilters: () => void;
}

const initialFilter: TransactionFilter = {};

export const useFilterStore = create<FilterState>((set) => ({
  filter: initialFilter,

  setFilter: (partial) =>
    set((state) => ({
      filter: { ...state.filter, ...partial },
    })),

  setType: (type) =>
    set((state) => ({
      filter: { ...state.filter, type },
    })),

  setCategoryId: (categoryId) =>
    set((state) => ({
      filter: { ...state.filter, categoryId },
    })),

  setDateRange: (dateFrom, dateTo) =>
    set((state) => ({
      filter: { ...state.filter, dateFrom, dateTo },
    })),

  setSearchQuery: (searchQuery) =>
    set((state) => ({
      filter: { ...state.filter, searchQuery },
    })),

  clearFilters: () =>
    set({ filter: {} }),
}));
