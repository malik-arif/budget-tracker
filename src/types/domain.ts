export interface TransactionInput {
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  date: string; // ISO date string
  description?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface BudgetInput {
  categoryId: string;
  amount: number;
  period: string; // format: "YYYY-MM"
}

export interface BudgetStatus {
  budgetAmount: number;
  spent: number;
  percentage: number;
  status: 'normal' | 'warning' | 'exceeded';
}

export interface CategoryInput {
  name: string;
  type: 'income' | 'expense';
}

export interface TransactionFilter {
  type?: 'income' | 'expense';
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  searchQuery?: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  expenseByCategory: Record<string, number>;
  incomeByCategory: Record<string, number>;
}
