import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { validateBudget, calculateBudgetStatus } from '@/lib/domain/budget';
import type { BudgetInput } from '@/types/domain';
import type { Budget, Transaction } from '@/types/database';

const isoDateStringArb = fc.integer({ min: 2020, max: 2030 }).chain(year =>
  fc.integer({ min: 1, max: 12 }).chain(month =>
    fc.integer({ min: 1, max: 28 }).map(day =>
      `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    )
  )
);

/**
 * Feature: budget-tracker, Property 6: Budget status calculation correctness
 * Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5
 *
 * For any budget amount (> 0) and total expenses (>= 0), calculateBudgetStatus SHALL return:
 * - percentage equal to (spent / budgetAmount) * 100
 * - status: 'normal' when percentage < 80
 * - status: 'warning' when percentage >= 80 AND percentage <= 100
 * - status: 'exceeded' when percentage > 100
 */
describe('Feature: budget-tracker, Property 6: Budget status calculation correctness', () => {
  it('SHALL return correct percentage and status thresholds', () => {
    fc.assert(
      fc.property(
        // Generate a budget with amount > 0
        fc.record({
          id: fc.uuid(),
          userId: fc.uuid(),
          categoryId: fc.uuid(),
          amount: fc.double({ min: 0.01, max: 100000, noNaN: true, noDefaultInfinity: true }),
          period: fc.integer({ min: 2020, max: 2030 }).chain(year =>
            fc.integer({ min: 1, max: 12 }).map(month =>
              `${year}-${String(month).padStart(2, '0')}`
            )
          ),
          createdAt: isoDateStringArb.map(d => `${d}T00:00:00.000Z`),
        }),
        // Generate expense transactions matching the budget's categoryId
        fc.array(
          fc.double({ min: 0.01, max: 50000, noNaN: true, noDefaultInfinity: true }),
          { minLength: 0, maxLength: 10 }
        ),
        // Generate some non-matching transactions (different categoryId or income type)
        fc.array(
          fc.record({
            id: fc.uuid(),
            userId: fc.uuid(),
            amount: fc.double({ min: 0.01, max: 50000, noNaN: true, noDefaultInfinity: true }),
            type: fc.constantFrom('income' as const, 'expense' as const),
            categoryId: fc.uuid(),
            date: isoDateStringArb,
            description: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
            createdAt: isoDateStringArb.map(d => `${d}T00:00:00.000Z`),
          }),
          { minLength: 0, maxLength: 5 }
        ),
        (budget: Budget, matchingExpenseAmounts: number[], nonMatchingTransactions: Transaction[]) => {
          // Build matching expense transactions with the budget's categoryId
          const matchingExpenses: Transaction[] = matchingExpenseAmounts.map((amount, i) => ({
            id: `matching-${i}`,
            userId: budget.userId,
            amount,
            type: 'expense' as const,
            categoryId: budget.categoryId,
            date: `${budget.period}-15`,
            createdAt: `${budget.period}-15T00:00:00.000Z`,
          }));

          // Combine matching and non-matching transactions
          const allTransactions = [...matchingExpenses, ...nonMatchingTransactions];

          const result = calculateBudgetStatus(budget, allTransactions);

          // Calculate expected spent (only matching expenses)
          const expectedSpent = matchingExpenseAmounts.reduce((sum, a) => sum + a, 0);
          const expectedPercentage = (expectedSpent / budget.amount) * 100;

          // Assert budgetAmount
          expect(result.budgetAmount).toBe(budget.amount);

          // Assert spent matches sum of matching expenses
          expect(result.spent).toBeCloseTo(expectedSpent, 5);

          // Assert percentage calculation
          expect(result.percentage).toBeCloseTo(expectedPercentage, 5);

          // Assert status thresholds
          if (expectedPercentage > 100) {
            expect(result.status).toBe('exceeded');
          } else if (expectedPercentage >= 80) {
            expect(result.status).toBe('warning');
          } else {
            expect(result.status).toBe('normal');
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
