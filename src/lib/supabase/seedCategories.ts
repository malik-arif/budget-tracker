import { supabase } from './client';

export const DEFAULT_EXPENSE_CATEGORIES = [
  'Makanan',
  'Transportasi',
  'Belanja',
  'Tagihan',
  'Hiburan',
  'Lainnya',
] as const;

export const DEFAULT_INCOME_CATEGORIES = [
  'Gaji',
  'Freelance',
  'Investasi',
  'Lainnya',
] as const;

/**
 * Seed default categories for a new user.
 * This function is idempotent — it checks if the user already has categories
 * before inserting defaults.
 */
export async function seedDefaultCategories(userId: string): Promise<void> {
  try {
    // Check if user already has any categories
    const { data: existing, error: fetchError } = await supabase
      .from('categories')
      .select('id')
      .eq('user_id', userId)
      .limit(1);

    if (fetchError) {
      console.warn('[seedDefaultCategories] Failed to check existing categories:', fetchError.message);
      return;
    }

    // If user already has categories, skip seeding
    if (existing && existing.length > 0) {
      return;
    }

    // Build the rows to insert
    const rows = [
      ...DEFAULT_EXPENSE_CATEGORIES.map((name) => ({
        user_id: userId,
        name,
        type: 'expense' as const,
        is_default: true,
      })),
      ...DEFAULT_INCOME_CATEGORIES.map((name) => ({
        user_id: userId,
        name,
        type: 'income' as const,
        is_default: true,
      })),
    ];

    const { error: insertError } = await supabase
      .from('categories')
      .insert(rows);

    if (insertError) {
      console.warn('[seedDefaultCategories] Failed to insert default categories:', insertError.message);
    }
  } catch (error) {
    // Gracefully handle unexpected errors — don't crash the app
    console.warn('[seedDefaultCategories] Unexpected error:', error);
  }
}
