import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import type { Transaction } from '@/types/database';
import type { TransactionFilter, TransactionInput } from '@/types/domain';

/** Get current user ID from Supabase session */
async function getCurrentUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Tidak terautentikasi');
  return user.id;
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

/** Build the query key for transactions */
function transactionsQueryKey(filter?: TransactionFilter) {
  return ['transactions', filter ?? {}] as const;
}

/**
 * Fetch transactions from Supabase with optional filter.
 * Results are sorted by date DESC.
 */
export function useTransactions(filter?: TransactionFilter) {
  return useQuery<Transaction[]>({
    queryKey: transactionsQueryKey(filter),
    queryFn: async () => {
      let query = supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false });

      if (filter?.type) {
        query = query.eq('type', filter.type);
      }
      if (filter?.categoryId) {
        query = query.eq('category_id', filter.categoryId);
      }
      if (filter?.dateFrom) {
        query = query.gte('date', filter.dateFrom);
      }
      if (filter?.dateTo) {
        query = query.lte('date', filter.dateTo);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      let transactions = (data ?? []).map(mapTransaction);

      // Apply client-side search filter (description search not supported via PostgREST easily)
      if (filter?.searchQuery && filter.searchQuery.trim() !== '') {
        const lowerQuery = filter.searchQuery.toLowerCase();
        transactions = transactions.filter(
          (t) =>
            t.description !== undefined &&
            t.description.toLowerCase().includes(lowerQuery)
        );
      }

      return transactions;
    },
  });
}

/**
 * Mutation to add a new transaction with optimistic update.
 */
export function useAddTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TransactionInput) => {
      const userId = await getCurrentUserId();
      const { data, error } = await supabase
        .from('transactions')
        .insert({
          user_id: userId,
          amount: input.amount,
          type: input.type,
          category_id: input.categoryId,
          date: input.date,
          description: input.description ?? null,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return mapTransaction(data as Record<string, unknown>);
    },
    onMutate: async (input) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['transactions'] });

      // Snapshot previous value
      const previousTransactions = queryClient.getQueriesData<Transaction[]>({
        queryKey: ['transactions'],
      });

      // Optimistically add the new transaction
      const optimisticTransaction: Transaction = {
        id: `temp-${Date.now()}`,
        userId: '',
        amount: input.amount,
        type: input.type,
        categoryId: input.categoryId,
        date: input.date,
        description: input.description,
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueriesData<Transaction[]>(
        { queryKey: ['transactions'] },
        (old) => (old ? [optimisticTransaction, ...old] : [optimisticTransaction])
      );

      return { previousTransactions };
    },
    onError: (_err, _input, context) => {
      // Rollback on error
      if (context?.previousTransactions) {
        for (const [queryKey, data] of context.previousTransactions) {
          queryClient.setQueryData(queryKey, data);
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['budgetStatuses'] });
    },
  });
}

/**
 * Mutation to delete a transaction with optimistic update.
 */
export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (transactionId: string) => {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', transactionId);

      if (error) {
        throw error;
      }
    },
    onMutate: async (transactionId) => {
      await queryClient.cancelQueries({ queryKey: ['transactions'] });

      const previousTransactions = queryClient.getQueriesData<Transaction[]>({
        queryKey: ['transactions'],
      });

      queryClient.setQueriesData<Transaction[]>(
        { queryKey: ['transactions'] },
        (old) => (old ? old.filter((t) => t.id !== transactionId) : [])
      );

      return { previousTransactions };
    },
    onError: (_err, _id, context) => {
      if (context?.previousTransactions) {
        for (const [queryKey, data] of context.previousTransactions) {
          queryClient.setQueryData(queryKey, data);
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['budgetStatuses'] });
    },
  });
}