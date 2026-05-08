import type { BudgetInput, BudgetStatus, ValidationResult } from '@/types/domain';
import type { Budget, Transaction } from '@/types/database';

/**
 * Validates a budget input.
 * Returns valid: true if amount > 0.
 * Otherwise returns valid: false with appropriate error messages.
 */
export function validateBudget(input: BudgetInput): ValidationResult {
  const errors: string[] = [];

  if (input.amount <= 0) {
    errors.push('Jumlah anggaran harus lebih besar dari nol');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Calculates the budget status for a given budget and list of transactions.
 * Only transactions with type === 'expense' AND matching categoryId are summed.
 * Returns budgetAmount, spent, percentage, and status (normal/warning/exceeded).
 */
export function calculateBudgetStatus(
  budget: Budget,
  expenses: Transaction[]
): BudgetStatus {
  const spent = expenses
    .filter(
      (transaction) =>
        transaction.type === 'expense' &&
        transaction.categoryId === budget.categoryId
    )
    .reduce((total, transaction) => total + transaction.amount, 0);

  const percentage = (spent / budget.amount) * 100;

  let status: 'normal' | 'warning' | 'exceeded';
  if (percentage > 100) {
    status = 'exceeded';
  } else if (percentage >= 80) {
    status = 'warning';
  } else {
    status = 'normal';
  }

  return {
    budgetAmount: budget.amount,
    spent,
    percentage,
    status,
  };
}
