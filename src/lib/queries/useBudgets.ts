import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { calculateBudgetStatus } from '@/lib/domain/budget';
import type { Budget, Transaction } from '@/types/database';
import type { BudgetInput, BudgetStatus } from '@/types/domain';

/** Get current user ID from Supabase session */
async function getCurrentUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Tidak terautentikasi');
  return user.id;
}

/** Map snake_case Supabase row to camelCase Budget */
function mapBudget(row: Record<string, unknown>): Budget {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    categoryId: row.category_id as string,
    amount: Number(row.amount),
    period: row.period as string,
    createdAt: row.created_at as string,
  };
}

/** Map snake_case Supabase row to camelCase Transaction */
function mapTransaction(row: Record<string, unknown>): Transaction {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    amount: Number(row.amount),
    type: row.type as 'income' | 'expense',
    categoryId: row.category_id as string,
    date: row.date as string,
    description: (row.description as string) ?? undefined,
    createdAt: row.created_at as string,
  };
}

/** Build the query key for budgets */
function budgetsQueryKey(period: string) {
  return ['budgets', period] as const;
}

/**
 * Fetch budgets for a specific period from Supabase.
 */
export function useBudgets(period: string) {
  return useQuery<Budget[]>({
    queryKey: budgetsQueryKey(period),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('period', period);

      if (error) {
        throw error;
      }

      return (data ?? []).map(mapBudget);
    },
  });
}

/**
 * Mutation to set/update a budget.
 * Uses upsert on the unique constraint (user_id, category_id, period).
 */
export function useSetBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: BudgetInput) => {
      const userId = await getCurrentUserId();
      const { data, error } = await supabase
        .from('budgets')
        .upsert(
          {
            user_id: userId,
            category_id: input.categoryId,
            amount: input.amount,
            period: input.period,
          },
          { onConflict: 'user_id,category_id,period' }
        )
        .select()
        .single();

      if (error) {
        throw error;
      }

      return mapBudget(data as Record<string, unknown>);
    },
    onSettled: (_data, _error, input) => {
      queryClient.invalidateQueries({ queryKey: ['budgets', input.period] });
      queryClient.invalidateQueries({ queryKey: ['budgetStatuses', input.period] });
    },
  });
}

/**
 * Computed query that fetches both budgets and expense transactions for a period,
 * then uses calculateBudgetStatus to compute BudgetStatus for each budget.
 */
export function useBudgetStatuses(period: string) {
  return useQuery<BudgetStatus[]>({
    queryKey: ['budgetStatuses', period],
    queryFn: async () => {
      // Fetch budgets for the period
      const { data: budgetData, error: budgetError } = await supabase
        .from('budgets')
        .select('*')
        .eq('period', period);

      if (budgetError) {
        throw budgetError;
      }

      const budgets = (budgetData ?? []).map(mapBudget);

      if (budgets.length === 0) {
        return [];
      }

      // Fetch expense transactions for the period
      // Period format is "YYYY-MM", so we filter dates that start with the period
      const startDate = `${period}-01`;
      // Calculate end of month
      const [year, month] = period.split('-').map(Number);
      const lastDay = new Date(year, month, 0).getDate();
      const endDate = `${period}-${String(lastDay).padStart(2, '0')}`;

      const { data: transactionData, error: transactionError } = await supabase
        .from('transactions')
        .select('*')
        .eq('type', 'expense')
        .gte('date', startDate)
        .lte('date', endDate);

      if (transactionError) {
        throw transactionError;
      }

      const expenses = (transactionData ?? []).map(mapTransaction);

      // Calculate budget status for each budget
      return budgets.map((budget) => calculateBudgetStatus(budget, expenses));
    },
  });
}
