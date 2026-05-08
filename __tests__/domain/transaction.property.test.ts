import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { validateTransaction, calculateBalance } from '@/lib/domain/transaction';
import type { TransactionInput } from '@/types/domain';
import type { Transaction } from '@/types/database';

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
  description: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
  createdAt: isoDateStringArb.map(d => `${d}T00:00:00.000Z`),
});

/**
 * Feature: budget-tracker, Property 1: Transaction validation correctness
 * Validates: Requirements 1.1, 1.2, 1.3
 *
 * For any TransactionInput, validateTransaction SHALL return valid: true
 * if and only if the amount is greater than zero AND a categoryId is provided.
 * Otherwise it SHALL return valid: false with appropriate error messages.
 */
describe('Feature: budget-tracker, Property 1: Transaction validation correctness', () => {
  const transactionTypeArb = fc.constantFrom('income' as const, 'expense' as const);

  it('SHALL return valid: true iff amount > 0 AND categoryId is non-empty', () => {
    fc.assert(
      fc.property(
        fc.record({
          amount: fc.double({ min: -1000, max: 1000, noNaN: true, noDefaultInfinity: true }),
          type: transactionTypeArb,
          categoryId: fc.oneof(
            fc.string({ minLength: 0, maxLength: 50 }),
            fc.constant(''),
            fc.constant('   ')
          ),
          date: isoDateStringArb,
          description: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
        }),
        (input: TransactionInput) => {
          const result = validateTransaction(input);

          const amountValid = input.amount > 0;
          const categoryValid = input.categoryId.trim() !== '';
          const shouldBeValid = amountValid && categoryValid;

          expect(result.valid).toBe(shouldBeValid);

          if (!shouldBeValid) {
            expect(result.errors.length).toBeGreaterThan(0);
          } else {
            expect(result.errors).toHaveLength(0);
          }

          // Check specific error messages
          if (!amountValid) {
            expect(result.errors.some(e => e.includes('nol') || e.includes('lebih besar'))).toBe(true);
          }
          if (!categoryValid) {
            expect(result.errors.some(e => e.includes('Kategori') || e.includes('wajib'))).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});


/**
 * Feature: budget-tracker, Property 3: Balance invariant on transaction deletion
 * Validates: Requirements 1.5
 *
 * For any list of transactions and any single transaction removed from that list,
 * the new balance SHALL differ from the original balance by exactly the removed
 * transaction's amount (subtracted if income, added if expense).
 */
describe('Feature: budget-tracker, Property 3: Balance invariant on transaction deletion', () => {
  it('balance difference SHALL equal removed transaction amount (subtract if income, add if expense)', () => {
    fc.assert(
      fc.property(
        fc.array(transactionArb, { minLength: 1, maxLength: 50 }),
        (transactions) => {
          // Pick a random index to remove
          const indexToRemove = Math.floor(Math.random() * transactions.length);
          const removedTransaction = transactions[indexToRemove];

          const originalBalance = calculateBalance(transactions);
          const remainingTransactions = transactions.filter((_, i) => i !== indexToRemove);
          const newBalance = calculateBalance(remainingTransactions);

          const difference = originalBalance - newBalance;

          if (removedTransaction.type === 'income') {
            // Removing an income should decrease balance by its amount
            expect(difference).toBeCloseTo(removedTransaction.amount, 5);
          } else {
            // Removing an expense should increase balance by its amount (difference is negative)
            expect(difference).toBeCloseTo(-removedTransaction.amount, 5);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
