import type { CategoryInput, ValidationResult } from '@/types/domain';
import type { Category, Transaction } from '@/types/database';

/**
 * Validates a category input against existing categories.
 * Returns valid: true if no existing category has the same name (case-insensitive) AND the same type.
 * A category with the same name but different type is accepted.
 */
export function validateCategory(
  input: CategoryInput,
  existingCategories: Category[]
): ValidationResult {
  const errors: string[] = [];

  const isDuplicate = existingCategories.some(
    (category) =>
      category.name.toLowerCase() === input.name.toLowerCase() &&
      category.type === input.type
  );

  if (isDuplicate) {
    errors.push('Nama kategori sudah digunakan untuk tipe ini');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Checks whether a category can be deleted.
 * A category cannot be deleted if at least one transaction references it.
 */
export function canDeleteCategory(
  categoryId: string,
  transactions: Transaction[]
): { allowed: boolean; reason?: string } {
  const hasTransactions = transactions.some(
    (transaction) => transaction.categoryId === categoryId
  );

  if (hasTransactions) {
    return {
      allowed: false,
      reason: 'Kategori masih digunakan oleh transaksi',
    };
  }

  return { allowed: true };
}
