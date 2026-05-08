import type { Transaction } from '@/types/database';
import type { FinancialSummary } from '@/types/domain';

/**
 * Calculates a financial summary for a given period.
 *
 * - Filters transactions whose date starts with the period string (format "YYYY-MM")
 * - Computes totalIncome, totalExpense, and balance (totalIncome - totalExpense)
 * - Groups amounts by categoryId for both income and expense transactions
 */
export function calculateSummary(
  transactions: Transaction[],
  period: string
): FinancialSummary {
  const periodTransactions = transactions.filter((t) =>
    t.date.startsWith(period)
  );

  let totalIncome = 0;
  let totalExpense = 0;
  const expenseByCategory: Record<string, number> = {};
  const incomeByCategory: Record<string, number> = {};

  for (const transaction of periodTransactions) {
    if (transaction.type === 'income') {
      totalIncome += transaction.amount;
      incomeByCategory[transaction.categoryId] =
        (incomeByCategory[transaction.categoryId] ?? 0) + transaction.amount;
    } else {
      totalExpense += transaction.amount;
      expenseByCategory[transaction.categoryId] =
        (expenseByCategory[transaction.categoryId] ?? 0) + transaction.amount;
    }
  }

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    expenseByCategory,
    incomeByCategory,
  };
}
