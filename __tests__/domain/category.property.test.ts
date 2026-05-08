import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { validateCategory, canDeleteCategory } from '@/lib/domain/category';
import type { CategoryInput } from '@/types/domain';
import type { Category, Transaction } from '@/types/database';

const categoryTypeArb = fc.constantFrom('income' as const, 'expense' as const);

const categoryNameArb = fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0);

const categoryArb: fc.Arbitrary<Category> = fc.record({
  id: fc.uuid(),
  userId: fc.uuid(),
  name: categoryNameArb,
  type: categoryTypeArb,
  isDefault: fc.boolean(),
  createdAt: fc.constant('2024-01-01T00:00:00.000Z'),
});

const categoryInputArb: fc.Arbitrary<CategoryInput> = fc.record({
  name: categoryNameArb,
  type: categoryTypeArb,
});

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
 * Feature: budget-tracker, Property 4: Category validation uniqueness enforcement
 * Validates: Requirements 2.3, 2.4
 *
 * For any CategoryInput and existing category list, validateCategory SHALL return
 * valid: true if and only if no existing category has the same name (case-insensitive)
 * AND the same type. A category with the same name but different type SHALL be accepted.
 */
describe('Feature: budget-tracker, Property 4: Category validation uniqueness enforcement', () => {
  it('SHALL return valid: true iff no existing category has same name (case-insensitive) AND same type', () => {
    fc.assert(
      fc.property(
        categoryInputArb,
        fc.array(categoryArb, { minLength: 0, maxLength: 20 }),
        (input: CategoryInput, existingCategories: Category[]) => {
          const result = validateCategory(input, existingCategories);

          const hasDuplicate = existingCategories.some(
            (cat) =>
              cat.name.toLowerCase() === input.name.toLowerCase() &&
              cat.type === input.type
          );

          expect(result.valid).toBe(!hasDuplicate);

          if (hasDuplicate) {
            expect(result.errors.length).toBeGreaterThan(0);
          } else {
            expect(result.errors).toHaveLength(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('SHALL accept a category with the same name but different type', () => {
    fc.assert(
      fc.property(
        categoryNameArb,
        categoryTypeArb,
        fc.array(categoryArb, { minLength: 0, maxLength: 20 }),
        (name: string, type: 'income' | 'expense', baseCategories: Category[]) => {
          const oppositeType = type === 'income' ? 'expense' : 'income';

          // Create an existing category with the same name but opposite type
          const existingWithOppType: Category = {
            id: 'test-id',
            userId: 'test-user',
            name: name,
            type: oppositeType,
            isDefault: false,
            createdAt: '2024-01-01T00:00:00.000Z',
          };

          // Filter out any categories that would conflict with our input
          const nonConflicting = baseCategories.filter(
            (cat) =>
              !(cat.name.toLowerCase() === name.toLowerCase() && cat.type === type)
          );

          const categories = [...nonConflicting, existingWithOppType];

          const input: CategoryInput = { name, type };
          const result = validateCategory(input, categories);

          // Should be valid because same name with different type is allowed
          expect(result.valid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: budget-tracker, Property 5: Category deletion protection
 * Validates: Requirements 2.5
 *
 * For any category and transaction list, canDeleteCategory SHALL return
 * allowed: false if and only if at least one transaction in the list references
 * that category's ID.
 */
describe('Feature: budget-tracker, Property 5: Category deletion protection', () => {
  it('SHALL return allowed: false iff at least one transaction references the category', () => {
    fc.assert(
      fc.property(
        fc.uuid(),
        fc.array(transactionArb, { minLength: 0, maxLength: 30 }),
        (categoryId: string, transactions: Transaction[]) => {
          const result = canDeleteCategory(categoryId, transactions);

          const hasReference = transactions.some(
            (t) => t.categoryId === categoryId
          );

          expect(result.allowed).toBe(!hasReference);

          if (hasReference) {
            expect(result.reason).toBeDefined();
            expect(result.reason!.length).toBeGreaterThan(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('SHALL return allowed: false when transactions explicitly reference the category', () => {
    fc.assert(
      fc.property(
        fc.uuid(),
        fc.array(transactionArb, { minLength: 0, maxLength: 20 }),
        fc.array(transactionArb, { minLength: 1, maxLength: 5 }),
        (categoryId: string, otherTransactions: Transaction[], referencingTransactions: Transaction[]) => {
          // Create transactions that explicitly reference the category
          const withReference = referencingTransactions.map(t => ({
            ...t,
            categoryId,
          }));

          const allTransactions = [...otherTransactions, ...withReference];
          const result = canDeleteCategory(categoryId, allTransactions);

          expect(result.allowed).toBe(false);
          expect(result.reason).toBeDefined();
        }
      ),
      { numRuns: 100 }
    );
  });
});
