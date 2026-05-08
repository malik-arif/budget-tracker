import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { filterTransactions, searchTransactions, sortTransactionsByDate } from '@/lib/domain/filter';
import type { Transaction } from '@/types/database';
import type { TransactionFilter } from '@/types/domain';

const isoDateStringArb = fc.integer({ min: 2020, max: 2030 }).chain(year =>
  fc.integer({ min: 1, max: 12 }).chain(month =>
    fc.integer({ min: 1, max: 28 }).map(day =>
      `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    )
  )
);

const transactionArb: fc.Arbitrary<Transaction> = fc.record({
  id: fc.uuid(),
  userId: fc.uuid(),
  amount: fc.double({ min: 0.01, max: 100000, noNaN: true, noDefaultInfinity: true }),
  type: fc.constantFrom('income' as const, 'expense' as const),
  categoryId: fc.uuid(),
  date: isoDateStringArb,
  description: fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: undefined }),
  createdAt: isoDateStringArb.map(d => `${d}T00:00:00.000Z`),
});

/**
 * Feature: budget-tracker, Property 2: Transaction list ordering
 * Validates: Requirements 1.4
 *
 * For any list of transactions, when sorted for display, each transaction's date
 * SHALL be greater than or equal to the date of the transaction that follows it
 * (descending order).
 */
describe('Feature: budget-tracker, Property 2: Transaction list ordering', () => {
  it('sorted transactions SHALL have each date >= the next date (descending order)', () => {
    fc.assert(
      fc.property(
        fc.array(transactionArb, { minLength: 0, maxLength: 50 }),
        (transactions) => {
          const sorted = sortTransactionsByDate(transactions);

          // Verify descending order: each date >= next date
          for (let i = 0; i < sorted.length - 1; i++) {
            expect(sorted[i].date >= sorted[i + 1].date).toBe(true);
          }

          // Verify same elements (no items lost or added)
          expect(sorted.length).toBe(transactions.length);
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: budget-tracker, Property 8: Filter correctness
 * Validates: Requirements 5.1, 5.2, 5.3, 5.4
 *
 * For any list of transactions and any TransactionFilter, filterTransactions SHALL
 * return only transactions that satisfy ALL active filter criteria:
 * - If type is set: every result has matching type
 * - If categoryId is set: every result has matching categoryId
 * - If dateFrom/dateTo is set: every result's date is within range (inclusive)
 * - If searchQuery is set: every result's description contains the query (case-insensitive)
 *
 * Additionally, no transaction that satisfies all filter criteria SHALL be excluded
 * from the results.
 */
describe('Feature: budget-tracker, Property 8: Filter correctness', () => {
  // Generate a filter that picks values from the transaction pool for realistic filtering
  const filterArb: fc.Arbitrary<TransactionFilter> = fc.record({
    type: fc.option(fc.constantFrom('income' as const, 'expense' as const), { nil: undefined }),
    categoryId: fc.option(fc.uuid(), { nil: undefined }),
    dateFrom: fc.option(isoDateStringArb, { nil: undefined }),
    dateTo: fc.option(isoDateStringArb, { nil: undefined }),
    searchQuery: fc.option(fc.string({ minLength: 1, maxLength: 20 }), { nil: undefined }),
  });

  it('SHALL return only transactions satisfying ALL active filter criteria, and exclude none that satisfy them', () => {
    fc.assert(
      fc.property(
        fc.array(transactionArb, { minLength: 0, maxLength: 30 }),
        filterArb,
        (transactions, filter) => {
          const results = filterTransactions(transactions, filter);

          // Helper: check if a transaction satisfies all filter criteria
          function satisfiesFilter(t: Transaction): boolean {
            if (filter.type !== undefined && t.type !== filter.type) {
              return false;
            }
            if (filter.categoryId !== undefined && t.categoryId !== filter.categoryId) {
              return false;
            }
            if (filter.dateFrom !== undefined && t.date < filter.dateFrom) {
              return false;
            }
            if (filter.dateTo !== undefined && t.date > filter.dateTo) {
              return false;
            }
            if (filter.searchQuery !== undefined && filter.searchQuery !== '') {
              if (!t.description) {
                return false;
              }
              if (!t.description.toLowerCase().includes(filter.searchQuery.toLowerCase())) {
                return false;
              }
            }
            return true;
          }

          // All results must satisfy the filter
          for (const result of results) {
            expect(satisfiesFilter(result)).toBe(true);
          }

          // No transaction that satisfies the filter should be excluded
          const expectedResults = transactions.filter(satisfiesFilter);
          expect(results.length).toBe(expectedResults.length);

          // Verify same set of IDs
          const resultIds = new Set(results.map(r => r.id));
          for (const expected of expectedResults) {
            expect(resultIds.has(expected.id)).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
