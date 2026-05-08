import type { Transaction } from '@/types/database';
import type { TransactionFilter } from '@/types/domain';

/**
 * Filters transactions based on the provided filter criteria.
 * All filter criteria are optional — an empty filter returns all transactions.
 * When multiple criteria are set, ALL must be satisfied (AND logic).
 *
 * - type: matches transaction type exactly
 * - categoryId: matches transaction categoryId exactly
 * - dateFrom: transaction date >= dateFrom (inclusive, ISO string comparison)
 * - dateTo: transaction date <= dateTo (inclusive, ISO string comparison)
 * - searchQuery: transaction description contains query (case-insensitive)
 */
export function filterTransactions(
  transactions: Transaction[],
  filter: TransactionFilter
): Transaction[] {
  return transactions.filter((transaction) => {
    if (filter.type !== undefined && transaction.type !== filter.type) {
      return false;
    }

    if (filter.categoryId !== undefined && transaction.categoryId !== filter.categoryId) {
      return false;
    }

    if (filter.dateFrom !== undefined && transaction.date < filter.dateFrom) {
      return false;
    }

    if (filter.dateTo !== undefined && transaction.date > filter.dateTo) {
      return false;
    }

    if (filter.searchQuery !== undefined && filter.searchQuery !== '') {
      if (!transaction.description) {
        return false;
      }
      if (!transaction.description.toLowerCase().includes(filter.searchQuery.toLowerCase())) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Searches transactions by description using case-insensitive matching.
 * Transactions without a description will not match any query.
 */
export function searchTransactions(
  transactions: Transaction[],
  query: string
): Transaction[] {
  if (!query || query.trim() === '') {
    return transactions;
  }

  const lowerQuery = query.toLowerCase();
  return transactions.filter(
    (transaction) =>
      transaction.description !== undefined &&
      transaction.description.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Sorts transactions by date in descending order (newest first).
 * For transactions with the same date, original order is preserved (stable sort).
 */
export function sortTransactionsByDate(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date > b.date) return -1;
    if (a.date < b.date) return 1;
    return 0;
  });
}
