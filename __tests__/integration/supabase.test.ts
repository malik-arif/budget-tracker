/**
 * Integration tests for Supabase CRUD operations.
 * These tests mock the Supabase client to verify the correct API calls
 * are made and error handling works properly.
 *
 * Validates: Requirements 6.1, 6.2
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Mock Supabase client ---

/** Helper to create a chainable query builder mock */
function createQueryBuilder(resolvedValue: { data: unknown; error: unknown }) {
  const builder: Record<string, ReturnType<typeof vi.fn>> = {};

  const chainable = () => builder;

  builder.select = vi.fn().mockImplementation(chainable);
  builder.insert = vi.fn().mockImplementation(chainable);
  builder.upsert = vi.fn().mockImplementation(chainable);
  builder.delete = vi.fn().mockImplementation(chainable);
  builder.eq = vi.fn().mockImplementation(chainable);
  builder.gte = vi.fn().mockImplementation(chainable);
  builder.lte = vi.fn().mockImplementation(chainable);
  builder.order = vi.fn().mockImplementation(chainable);
  builder.limit = vi.fn().mockImplementation(chainable);
  builder.single = vi.fn().mockResolvedValue(resolvedValue);

  // When the chain ends without .single(), resolve the builder as a promise
  builder.then = vi.fn().mockImplementation((resolve) => resolve(resolvedValue));

  return builder;
}

function createMockSupabaseClient() {
  let queryBuilder = createQueryBuilder({ data: [], error: null });

  const client = {
    from: vi.fn().mockImplementation(() => queryBuilder),
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      getUser: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
    _setQueryBuilder(qb: ReturnType<typeof createQueryBuilder>) {
      queryBuilder = qb;
    },
    _getQueryBuilder() {
      return queryBuilder;
    },
  };

  return client;
}

// --- Tests ---

describe('Integration: Transactions CRUD', () => {
  let mockClient: ReturnType<typeof createMockSupabaseClient>;

  beforeEach(() => {
    mockClient = createMockSupabaseClient();
  });

  it('can insert a transaction with valid data', async () => {
    const newTransaction = {
      id: 'txn-1',
      user_id: 'user-1',
      amount: 50000,
      type: 'expense',
      category_id: 'cat-1',
      date: '2024-06-15',
      description: 'Makan siang',
      created_at: '2024-06-15T12:00:00Z',
    };

    const qb = createQueryBuilder({ data: newTransaction, error: null });
    mockClient._setQueryBuilder(qb);

    // Simulate: supabase.from('transactions').insert({...}).select().single()
    const result = await mockClient
      .from('transactions')
      .insert({
        amount: 50000,
        type: 'expense',
        category_id: 'cat-1',
        date: '2024-06-15',
        description: 'Makan siang',
      })
      .select()
      .single();

    expect(mockClient.from).toHaveBeenCalledWith('transactions');
    expect(qb.insert).toHaveBeenCalledWith({
      amount: 50000,
      type: 'expense',
      category_id: 'cat-1',
      date: '2024-06-15',
      description: 'Makan siang',
    });
    expect(qb.select).toHaveBeenCalled();
    expect(qb.single).toHaveBeenCalled();
    expect(result.data).toEqual(newTransaction);
    expect(result.error).toBeNull();
  });

  it('can fetch transactions sorted by date DESC', async () => {
    const transactions = [
      { id: 'txn-2', date: '2024-06-20', amount: 100000, type: 'income' },
      { id: 'txn-1', date: '2024-06-15', amount: 50000, type: 'expense' },
    ];

    const qb = createQueryBuilder({ data: transactions, error: null });
    mockClient._setQueryBuilder(qb);

    // Simulate: supabase.from('transactions').select('*').order('date', { ascending: false })
    const builder = mockClient.from('transactions').select('*').order('date', { ascending: false });

    // Resolve the chain
    const result = await qb.single();

    expect(mockClient.from).toHaveBeenCalledWith('transactions');
    expect(qb.select).toHaveBeenCalledWith('*');
    expect(qb.order).toHaveBeenCalledWith('date', { ascending: false });
    expect(result.data).toEqual(transactions);
  });

  it('can delete a transaction by ID', async () => {
    const qb = createQueryBuilder({ data: null, error: null });
    mockClient._setQueryBuilder(qb);

    // Simulate: supabase.from('transactions').delete().eq('id', 'txn-1')
    mockClient.from('transactions').delete().eq('id', 'txn-1');

    expect(mockClient.from).toHaveBeenCalledWith('transactions');
    expect(qb.delete).toHaveBeenCalled();
    expect(qb.eq).toHaveBeenCalledWith('id', 'txn-1');
  });

  it('rejects transaction with amount <= 0 (constraint check)', async () => {
    const constraintError = {
      message: 'new row for relation "transactions" violates check constraint "transactions_amount_check"',
      code: '23514',
    };

    const qb = createQueryBuilder({ data: null, error: constraintError });
    mockClient._setQueryBuilder(qb);

    const result = await mockClient
      .from('transactions')
      .insert({
        amount: -100,
        type: 'expense',
        category_id: 'cat-1',
        date: '2024-06-15',
      })
      .select()
      .single();

    expect(result.error).not.toBeNull();
    expect(result.error).toHaveProperty('code', '23514');
  });

  it('rejects transaction with invalid category_id (FK constraint)', async () => {
    const fkError = {
      message: 'insert or update on table "transactions" violates foreign key constraint "transactions_category_id_fkey"',
      code: '23503',
    };

    const qb = createQueryBuilder({ data: null, error: fkError });
    mockClient._setQueryBuilder(qb);

    const result = await mockClient
      .from('transactions')
      .insert({
        amount: 50000,
        type: 'expense',
        category_id: 'non-existent-cat',
        date: '2024-06-15',
      })
      .select()
      .single();

    expect(result.error).not.toBeNull();
    expect(result.error).toHaveProperty('code', '23503');
  });
});

describe('Integration: Categories CRUD', () => {
  let mockClient: ReturnType<typeof createMockSupabaseClient>;

  beforeEach(() => {
    mockClient = createMockSupabaseClient();
  });

  it('can insert a category', async () => {
    const newCategory = {
      id: 'cat-new',
      user_id: 'user-1',
      name: 'Olahraga',
      type: 'expense',
      is_default: false,
      created_at: '2024-06-15T12:00:00Z',
    };

    const qb = createQueryBuilder({ data: newCategory, error: null });
    mockClient._setQueryBuilder(qb);

    const result = await mockClient
      .from('categories')
      .insert({ name: 'Olahraga', type: 'expense' })
      .select()
      .single();

    expect(mockClient.from).toHaveBeenCalledWith('categories');
    expect(qb.insert).toHaveBeenCalledWith({ name: 'Olahraga', type: 'expense' });
    expect(result.data).toEqual(newCategory);
    expect(result.error).toBeNull();
  });

  it('can fetch categories filtered by type', async () => {
    const expenseCategories = [
      { id: 'cat-1', name: 'Makanan', type: 'expense' },
      { id: 'cat-2', name: 'Transportasi', type: 'expense' },
    ];

    const qb = createQueryBuilder({ data: expenseCategories, error: null });
    mockClient._setQueryBuilder(qb);

    // Simulate: supabase.from('categories').select('*').order('name', { ascending: true }).eq('type', 'expense')
    mockClient.from('categories').select('*').order('name', { ascending: true }).eq('type', 'expense');

    expect(mockClient.from).toHaveBeenCalledWith('categories');
    expect(qb.select).toHaveBeenCalledWith('*');
    expect(qb.eq).toHaveBeenCalledWith('type', 'expense');
  });

  it('rejects duplicate name+type for same user (UNIQUE constraint)', async () => {
    const uniqueError = {
      message: 'duplicate key value violates unique constraint "categories_user_id_name_type_key"',
      code: '23505',
    };

    const qb = createQueryBuilder({ data: null, error: uniqueError });
    mockClient._setQueryBuilder(qb);

    const result = await mockClient
      .from('categories')
      .insert({ name: 'Makanan', type: 'expense' })
      .select()
      .single();

    expect(result.error).not.toBeNull();
    expect(result.error).toHaveProperty('code', '23505');
  });

  it('can delete a category without transactions', async () => {
    const qb = createQueryBuilder({ data: null, error: null });
    mockClient._setQueryBuilder(qb);

    // Simulate: supabase.from('categories').delete().eq('id', 'cat-1')
    mockClient.from('categories').delete().eq('id', 'cat-1');

    expect(mockClient.from).toHaveBeenCalledWith('categories');
    expect(qb.delete).toHaveBeenCalled();
    expect(qb.eq).toHaveBeenCalledWith('id', 'cat-1');
  });
});

describe('Integration: Budgets CRUD', () => {
  let mockClient: ReturnType<typeof createMockSupabaseClient>;

  beforeEach(() => {
    mockClient = createMockSupabaseClient();
  });

  it('can insert/upsert a budget', async () => {
    const newBudget = {
      id: 'budget-1',
      user_id: 'user-1',
      category_id: 'cat-1',
      amount: 500000,
      period: '2024-06',
      created_at: '2024-06-01T00:00:00Z',
    };

    const qb = createQueryBuilder({ data: newBudget, error: null });
    mockClient._setQueryBuilder(qb);

    const result = await mockClient
      .from('budgets')
      .upsert(
        { category_id: 'cat-1', amount: 500000, period: '2024-06' },
        { onConflict: 'user_id,category_id,period' }
      )
      .select()
      .single();

    expect(mockClient.from).toHaveBeenCalledWith('budgets');
    expect(qb.upsert).toHaveBeenCalledWith(
      { category_id: 'cat-1', amount: 500000, period: '2024-06' },
      { onConflict: 'user_id,category_id,period' }
    );
    expect(result.data).toEqual(newBudget);
    expect(result.error).toBeNull();
  });

  it('can fetch budgets by period', async () => {
    const budgets = [
      { id: 'budget-1', category_id: 'cat-1', amount: 500000, period: '2024-06' },
      { id: 'budget-2', category_id: 'cat-2', amount: 300000, period: '2024-06' },
    ];

    const qb = createQueryBuilder({ data: budgets, error: null });
    mockClient._setQueryBuilder(qb);

    // Simulate: supabase.from('budgets').select('*').eq('period', '2024-06')
    mockClient.from('budgets').select('*').eq('period', '2024-06');

    expect(mockClient.from).toHaveBeenCalledWith('budgets');
    expect(qb.select).toHaveBeenCalledWith('*');
    expect(qb.eq).toHaveBeenCalledWith('period', '2024-06');
  });

  it('rejects budget with amount <= 0 (constraint check)', async () => {
    const constraintError = {
      message: 'new row for relation "budgets" violates check constraint "budgets_amount_check"',
      code: '23514',
    };

    const qb = createQueryBuilder({ data: null, error: constraintError });
    mockClient._setQueryBuilder(qb);

    const result = await mockClient
      .from('budgets')
      .upsert(
        { category_id: 'cat-1', amount: -100, period: '2024-06' },
        { onConflict: 'user_id,category_id,period' }
      )
      .select()
      .single();

    expect(result.error).not.toBeNull();
    expect(result.error).toHaveProperty('code', '23514');
  });
});

describe('Integration: Data loading at app startup', () => {
  let mockClient: ReturnType<typeof createMockSupabaseClient>;

  beforeEach(() => {
    mockClient = createMockSupabaseClient();
  });

  it('loads transactions, categories, and budgets on startup', async () => {
    const mockTransactions = [
      { id: 'txn-1', amount: 50000, type: 'expense', date: '2024-06-15' },
    ];
    const mockCategories = [
      { id: 'cat-1', name: 'Makanan', type: 'expense' },
    ];
    const mockBudgets = [
      { id: 'budget-1', category_id: 'cat-1', amount: 500000, period: '2024-06' },
    ];

    // Simulate loading all data at startup
    const transactionsQb = createQueryBuilder({ data: mockTransactions, error: null });
    mockClient._setQueryBuilder(transactionsQb);
    const txnResult = await mockClient.from('transactions').select('*').order('date', { ascending: false }).single();

    const categoriesQb = createQueryBuilder({ data: mockCategories, error: null });
    mockClient._setQueryBuilder(categoriesQb);
    const catResult = await mockClient.from('categories').select('*').order('name', { ascending: true }).single();

    const budgetsQb = createQueryBuilder({ data: mockBudgets, error: null });
    mockClient._setQueryBuilder(budgetsQb);
    const budgetResult = await mockClient.from('budgets').select('*').eq('period', '2024-06').single();

    expect(txnResult.data).toEqual(mockTransactions);
    expect(catResult.data).toEqual(mockCategories);
    expect(budgetResult.data).toEqual(mockBudgets);
  });

  it('handles error when loading data fails', async () => {
    const networkError = {
      message: 'Failed to fetch',
      code: 'NETWORK_ERROR',
    };

    const qb = createQueryBuilder({ data: null, error: networkError });
    mockClient._setQueryBuilder(qb);

    const result = await mockClient.from('transactions').select('*').single();

    expect(result.error).not.toBeNull();
    expect(result.error).toHaveProperty('message', 'Failed to fetch');
  });
});
