import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { canDeleteCategory } from '@/lib/domain/category';
import type { Category, Transaction } from '@/types/database';
import type { CategoryInput } from '@/types/domain';

/** Get current user ID from Supabase session */
async function getCurrentUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Tidak terautentikasi');
  return user.id;
}

/** Map snake_case Supabase row to camelCase Category */
function mapCategory(row: Record<string, unknown>): Category {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    name: row.name as string,
    type: row.type as 'income' | 'expense',
    isDefault: row.is_default as boolean,
    createdAt: row.created_at as string,
  };
}

/** Build the query key for categories */
function categoriesQueryKey(type?: 'income' | 'expense') {
  return ['categories', type ?? 'all'] as const;
}

/**
 * Fetch categories from Supabase, optionally filtered by type.
 */
export function useCategories(type?: 'income' | 'expense') {
  return useQuery<Category[]>({
    queryKey: categoriesQueryKey(type),
    queryFn: async () => {
      let query = supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true });

      if (type) {
        query = query.eq('type', type);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      return (data ?? []).map(mapCategory);
    },
  });
}

/**
 * Mutation to add a new category.
 */
export function useAddCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CategoryInput) => {
      const userId = await getCurrentUserId();
      const { data, error } = await supabase
        .from('categories')
        .insert({
          user_id: userId,
          name: input.name,
          type: input.type,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return mapCategory(data as Record<string, unknown>);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

/**
 * Mutation to delete a category.
 * Checks canDeleteCategory before sending delete to Supabase.
 * Throws an error if the category is still used by transactions.
 */
export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (categoryId: string) => {
      // Fetch transactions that reference this category to check if deletion is allowed
      const { data: transactionData, error: fetchError } = await supabase
        .from('transactions')
        .select('id, category_id')
        .eq('category_id', categoryId)
        .limit(1);

      if (fetchError) {
        throw fetchError;
      }

      // Map to Transaction-like objects for canDeleteCategory check
      const transactions: Transaction[] = (transactionData ?? []).map(
        (row) => ({
          id: row.id as string,
          userId: '',
          amount: 0,
          type: 'expense' as const,
          categoryId: row.category_id as string,
          date: '',
          createdAt: '',
        })
      );

      const deleteCheck = canDeleteCategory(categoryId, transactions);
      if (!deleteCheck.allowed) {
        throw new Error(deleteCheck.reason ?? 'Kategori tidak dapat dihapus');
      }

      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', categoryId);

      if (error) {
        throw error;
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
