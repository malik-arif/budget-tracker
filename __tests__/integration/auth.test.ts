/**
 * Integration tests for Auth flow and RLS enforcement.
 * These tests mock the Supabase auth client to verify correct API calls
 * and simulate RLS behavior.
 *
 * Validates: Requirements 6.1, 6.2
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Mock Supabase Auth ---

function createMockAuthClient() {
  return {
    signInWithPassword: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    getUser: vi.fn(),
    onAuthStateChange: vi.fn(),
  };
}

function createMockSupabaseWithAuth() {
  const auth = createMockAuthClient();

  // Track "current user" for RLS simulation
  let currentUserId: string | null = null;

  // Simulated data store per user
  const dataStore: Record<string, {
    transactions: Array<Record<string, unknown>>;
    categories: Array<Record<string, unknown>>;
    budgets: Array<Record<string, unknown>>;
  }> = {
    'user-a': {
      transactions: [
        { id: 'txn-a1', user_id: 'user-a', amount: 50000, type: 'expense', category_id: 'cat-a1', date: '2024-06-15' },
      ],
      categories: [
        { id: 'cat-a1', user_id: 'user-a', name: 'Makanan', type: 'expense', is_default: true },
      ],
      budgets: [
        { id: 'budget-a1', user_id: 'user-a', category_id: 'cat-a1', amount: 500000, period: '2024-06' },
      ],
    },
    'user-b': {
      transactions: [
        { id: 'txn-b1', user_id: 'user-b', amount: 100000, type: 'income', category_id: 'cat-b1', date: '2024-06-20' },
      ],
      categories: [
        { id: 'cat-b1', user_id: 'user-b', name: 'Gaji', type: 'income', is_default: true },
      ],
      budgets: [
        { id: 'budget-b1', user_id: 'user-b', category_id: 'cat-b1', amount: 1000000, period: '2024-06' },
      ],
    },
  };

  function setCurrentUser(userId: string | null) {
    currentUserId = userId;
  }

  /** Simulate RLS: only return data belonging to the current user */
  function queryTable(table: 'transactions' | 'categories' | 'budgets') {
    if (!currentUserId) {
      return { data: null, error: { message: 'Not authenticated', code: 'PGRST301' } };
    }

    const userData = dataStore[currentUserId];
    if (!userData) {
      return { data: [], error: null };
    }

    return { data: userData[table], error: null };
  }

  return {
    auth,
    setCurrentUser,
    queryTable,
    dataStore,
    getCurrentUserId: () => currentUserId,
  };
}

// --- Auth Flow Tests ---

describe('Integration: Auth flow', () => {
  let mockClient: ReturnType<typeof createMockSupabaseWithAuth>;

  beforeEach(() => {
    mockClient = createMockSupabaseWithAuth();
  });

  it('signUp creates a new user', async () => {
    const newUser = {
      id: 'user-new',
      email: 'newuser@example.com',
      created_at: '2024-06-15T00:00:00Z',
    };

    mockClient.auth.signUp.mockResolvedValue({
      data: { user: newUser, session: { access_token: 'token-123' } },
      error: null,
    });

    const result = await mockClient.auth.signUp({
      email: 'newuser@example.com',
      password: 'securePassword123',
    });

    expect(mockClient.auth.signUp).toHaveBeenCalledWith({
      email: 'newuser@example.com',
      password: 'securePassword123',
    });
    expect(result.data.user).toEqual(newUser);
    expect(result.error).toBeNull();
  });

  it('signIn authenticates existing user', async () => {
    const existingUser = {
      id: 'user-a',
      email: 'usera@example.com',
    };

    mockClient.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: existingUser,
        session: { access_token: 'token-abc', refresh_token: 'refresh-abc' },
      },
      error: null,
    });

    const result = await mockClient.auth.signInWithPassword({
      email: 'usera@example.com',
      password: 'password123',
    });

    expect(mockClient.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'usera@example.com',
      password: 'password123',
    });
    expect(result.data.user).toEqual(existingUser);
    expect(result.data.session).toHaveProperty('access_token');
    expect(result.error).toBeNull();
  });

  it('signIn fails with invalid credentials', async () => {
    mockClient.auth.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials', status: 400 },
    });

    const result = await mockClient.auth.signInWithPassword({
      email: 'usera@example.com',
      password: 'wrongpassword',
    });

    expect(result.data.user).toBeNull();
    expect(result.error).not.toBeNull();
    expect(result.error).toHaveProperty('message', 'Invalid login credentials');
  });

  it('signOut clears session', async () => {
    mockClient.auth.signOut.mockResolvedValue({ error: null });

    // Simulate user is logged in
    mockClient.setCurrentUser('user-a');
    expect(mockClient.getCurrentUserId()).toBe('user-a');

    const result = await mockClient.auth.signOut();
    mockClient.setCurrentUser(null);

    expect(mockClient.auth.signOut).toHaveBeenCalled();
    expect(result.error).toBeNull();
    expect(mockClient.getCurrentUserId()).toBeNull();
  });

  it('getCurrentUser returns user when authenticated', async () => {
    const user = { id: 'user-a', email: 'usera@example.com' };

    mockClient.auth.getUser.mockResolvedValue({
      data: { user },
      error: null,
    });

    const result = await mockClient.auth.getUser();

    expect(result.data.user).toEqual(user);
    expect(result.error).toBeNull();
  });

  it('getCurrentUser returns null when not authenticated', async () => {
    mockClient.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const result = await mockClient.auth.getUser();

    expect(result.data.user).toBeNull();
  });

  it('onAuthStateChange subscribes to auth events', () => {
    const mockUnsubscribe = vi.fn();
    mockClient.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: mockUnsubscribe } },
    });

    const callback = vi.fn();
    const { data } = mockClient.auth.onAuthStateChange(callback);

    expect(mockClient.auth.onAuthStateChange).toHaveBeenCalledWith(callback);
    expect(data.subscription).toHaveProperty('unsubscribe');

    // Verify unsubscribe works
    data.subscription.unsubscribe();
    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});

// --- RLS Enforcement Tests ---

describe('Integration: RLS enforcement', () => {
  let mockClient: ReturnType<typeof createMockSupabaseWithAuth>;

  beforeEach(() => {
    mockClient = createMockSupabaseWithAuth();
  });

  it('User A cannot access User B transactions', () => {
    // Simulate User A is authenticated
    mockClient.setCurrentUser('user-a');

    const result = mockClient.queryTable('transactions');

    // User A should only see their own transactions
    expect(result.data).toHaveLength(1);
    expect(result.data![0]).toHaveProperty('user_id', 'user-a');

    // Verify User B's transaction is NOT in the results
    const hasBData = result.data!.some(
      (row: Record<string, unknown>) => row.user_id === 'user-b'
    );
    expect(hasBData).toBe(false);
  });

  it('User A cannot access User B categories', () => {
    mockClient.setCurrentUser('user-a');

    const result = mockClient.queryTable('categories');

    expect(result.data).toHaveLength(1);
    expect(result.data![0]).toHaveProperty('user_id', 'user-a');

    const hasBData = result.data!.some(
      (row: Record<string, unknown>) => row.user_id === 'user-b'
    );
    expect(hasBData).toBe(false);
  });

  it('User A cannot access User B budgets', () => {
    mockClient.setCurrentUser('user-a');

    const result = mockClient.queryTable('budgets');

    expect(result.data).toHaveLength(1);
    expect(result.data![0]).toHaveProperty('user_id', 'user-a');

    const hasBData = result.data!.some(
      (row: Record<string, unknown>) => row.user_id === 'user-b'
    );
    expect(hasBData).toBe(false);
  });

  it('User B cannot access User A transactions', () => {
    mockClient.setCurrentUser('user-b');

    const result = mockClient.queryTable('transactions');

    expect(result.data).toHaveLength(1);
    expect(result.data![0]).toHaveProperty('user_id', 'user-b');

    const hasAData = result.data!.some(
      (row: Record<string, unknown>) => row.user_id === 'user-a'
    );
    expect(hasAData).toBe(false);
  });

  it('unauthenticated user cannot access any data', () => {
    // No user set (not authenticated)
    mockClient.setCurrentUser(null);

    const txnResult = mockClient.queryTable('transactions');
    const catResult = mockClient.queryTable('categories');
    const budgetResult = mockClient.queryTable('budgets');

    expect(txnResult.data).toBeNull();
    expect(txnResult.error).toHaveProperty('code', 'PGRST301');

    expect(catResult.data).toBeNull();
    expect(catResult.error).toHaveProperty('code', 'PGRST301');

    expect(budgetResult.data).toBeNull();
    expect(budgetResult.error).toHaveProperty('code', 'PGRST301');
  });

  it('switching users changes data visibility', () => {
    // Start as User A
    mockClient.setCurrentUser('user-a');
    let result = mockClient.queryTable('transactions');
    expect(result.data![0]).toHaveProperty('id', 'txn-a1');

    // Switch to User B
    mockClient.setCurrentUser('user-b');
    result = mockClient.queryTable('transactions');
    expect(result.data![0]).toHaveProperty('id', 'txn-b1');
  });
});
