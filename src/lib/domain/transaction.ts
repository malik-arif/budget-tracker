import type { TransactionInput, ValidationResult } from '@/types/domain';
import type { Transaction } from '@/types/database';

/**
 * Validates a transaction input.
 * Returns valid: true if amount > 0 AND categoryId is non-empty.
 * Otherwise returns valid: false with appropriate error messages.
 */
export function validateTransaction(input: TransactionInput): ValidationResult {
  const errors: string[] = [];

  if (input.amount <= 0) {
    errors.push('Jumlah harus lebih besar dari nol');
  }

  if (!input.categoryId || input.categoryId.trim() === '') {
    errors.push('Kategori wajib dipilih');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Calculates the balance from a list of transactions.
 * Balance = total income - total expense.
 */
export function calculateBalance(transactions: Transaction[]): number {
  return transactions.reduce((balance, transaction) => {
    if (transaction.type === 'income') {
      return balance + transaction.amount;
    } else {
      return balance - transaction.amount;
    }
  }, 0);
}
