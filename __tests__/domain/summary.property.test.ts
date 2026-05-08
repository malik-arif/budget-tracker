import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { calculateSummary } from '@/lib/domain/summary';
import type { Transaction } from '@/types/database';

/**
 * Feature: budget-tracker, Property 7: Financial summary period correctness
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5
 *
 * For any list of transactions and any period string, calculateSummary SHALL:
 * - Include only transactions whose date falls within the specified period
 * - Return totalIncome equal to the sum of all income transaction amounts in that period
 * - Return totalExpense equal to the sum of all expense transaction amounts in that period
 * - Return balance equal to totalIncome - totalExpense
 * - Return expenseByCategory where the sum of all category values equals totalExpense
 * - Return incomeByCategory where the sum of all category values equals totalIncome
 */
describe('Feature: budget-tracker, Property 7: Financial summary period correctness', () => {
  const periodArb = fc.integer({ min: 2020, max: 2030 }).chain((year) =>
    fc.integer({ min: 1, max: 12 }).map(
      (month) => `${year}-${String(month).padStart(2, '0')}`
    )
  );

  const isoDateStringArb = fc.integer({ min: 2020, max: 2030 }).chain((year) =>
    fc.integer({ min: 1, max: 12 }).chain((month) =>
      fc.integer({ min: 1, max: 28 }).map(
        (day) =>
          `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      )
    )
  );

  const categoryIdArb = fc.constantFrom('cat-1', 'cat-2', 'cat-3', 'cat-4', 'cat-5');

  const transactionArb = fc.record({
    id: fc.uuid(),
    userId: fc.uuid(),
    amount: fc.double({ min: 0.01, max: 100000, noNaN: true, noDefaultInfinity: true }),
    type: fc.constantFrom('income' as const, 'expense' as const),
    categoryId: categoryIdArb,
    date: isoDateStringArb,
    description: fc.option(fc.string({ maxLength: 50 }), { nil: undefined }),
    createdAt: isoDateStringArb.map((d) => `${d}T00:00:00.000Z`),
  });

  it('SHALL include only transactions within the specified period', () => {
    fc.assert(
      fc.property(
        fc.array(transactionArb, { minLength: 0, maxLength: 20 }),
        periodArb,
        (transactions: Transaction[], period: string) => {
          const result = calculateSummary(transactions, period);

          // Manually compute expected values
          const inPeriod = transactions.filter((t) => t.date.startsWith(period));
          const expectedIncome = inPeriod
            .filter((t) => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
          const expectedExpense = inPeriod
            .filter((t) => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

          // totalIncome equals sum of income transactions in period
          expect(result.totalIncome).toBeCloseTo(expectedIncome, 5);

          // totalExpense equals sum of expense transactions in period
          expect(result.totalExpense).toBeCloseTo(expectedExpense, 5);

          // balance equals totalIncome - totalExpense
          expect(result.balance).toBeCloseTo(result.totalIncome - result.totalExpense, 5);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('SHALL return category breakdowns consistent with totals', () => {
    fc.assert(
      fc.property(
        fc.array(transactionArb, { minLength: 0, maxLength: 20 }),
        periodArb,
        (transactions: Transaction[], period: string) => {
          const result = calculateSummary(transactions, period);

          // Sum of expenseByCategory values equals totalExpense
          const expenseCategorySum = Object.values(result.expenseByCategory).reduce(
            (sum, v) => sum + v,
            0
          );
          expect(expenseCategorySum).toBeCloseTo(result.totalExpense, 5);

          // Sum of incomeByCategory values equals totalIncome
          const incomeCategorySum = Object.values(result.incomeByCategory).reduce(
            (sum, v) => sum + v,
            0
          );
          expect(incomeCategorySum).toBeCloseTo(result.totalIncome, 5);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('SHALL not include transactions outside the specified period', () => {
    fc.assert(
      fc.property(
        fc.array(transactionArb, { minLength: 1, maxLength: 20 }),
        periodArb,
        (transactions: Transaction[], period: string) => {
          const result = calculateSummary(transactions, period);

          // Transactions outside the period should not contribute
          const outsidePeriod = transactions.filter((t) => !t.date.startsWith(period));
          const outsideIncome = outsidePeriod
            .filter((t) => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
          const outsideExpense = outsidePeriod
            .filter((t) => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

          // If there are transactions outside the period, the totals should NOT include them
          const allIncome = transactions
            .filter((t) => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
          const allExpense = transactions
            .filter((t) => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

          // totalIncome should be allIncome minus outsideIncome
          expect(result.totalIncome).toBeCloseTo(allIncome - outsideIncome, 5);
          // totalExpense should be allExpense minus outsideExpense
          expect(result.totalExpense).toBeCloseTo(allExpense - outsideExpense, 5);
        }
      ),
      { numRuns: 100 }
    );
  });
});
