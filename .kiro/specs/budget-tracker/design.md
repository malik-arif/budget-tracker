# Design Document: Budget Tracker

## Overview

Budget Tracker adalah aplikasi keuangan pribadi cross-platform (Web, iOS, Android) yang memungkinkan pengguna mencatat transaksi pemasukan dan pengeluaran, mengelola kategori, menetapkan anggaran bulanan per kategori, dan melihat ringkasan keuangan. Aplikasi ini dirancang untuk di-develop dan di-maintain oleh solo developer.

### Tech Stack Decision

**Frontend: Expo (React Native + Web)**
- Satu codebase untuk iOS, Android, dan Web
- Expo Router untuk file-based routing yang konsisten di semua platform
- TypeScript untuk type safety
- Minimal konfigurasi native — cocok untuk solo dev

**Backend: Supabase**
- PostgreSQL sebagai database relasional — ideal untuk data transaksi keuangan yang memiliki relasi (transaksi → kategori, budget → kategori)
- Row Level Security (RLS) untuk keamanan data per user
- Auth bawaan (email, OAuth)
- Open-source, bisa self-host jika diperlukan di masa depan
- Pricing yang predictable dan free tier yang generous untuk awal
- Tidak ada vendor lock-in — data tetap di PostgreSQL standar

**State Management: Zustand + React Query (TanStack Query)**
- Zustand untuk local UI state yang ringan
- TanStack Query untuk server state, caching, dan sinkronisasi dengan Supabase

**Rationale**: Stack ini meminimalkan operational overhead. Supabase menangani database, auth, dan API tanpa perlu manage server sendiri. Expo menghilangkan kebutuhan maintain codebase terpisah untuk web dan mobile.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Client ["Client (Expo)"]
        UI[UI Components]
        Router[Expo Router]
        State[Zustand Store]
        Query[TanStack Query]
    end

    subgraph Backend ["Backend (Supabase)"]
        Auth[Supabase Auth]
        API[PostgREST API]
        DB[(PostgreSQL)]
        RLS[Row Level Security]
    end

    UI --> Router
    UI --> State
    UI --> Query
    Query --> API
    API --> RLS
    RLS --> DB
    Auth --> RLS
```

### Architecture Pattern

Aplikasi menggunakan **client-heavy architecture** dimana:
- Business logic (validasi, kalkulasi) berada di client-side sebagai pure functions
- Supabase bertindak sebagai data layer dengan security enforcement via RLS
- Tidak ada custom backend server — mengurangi infrastruktur yang perlu di-maintain

### Layer Structure

```
src/
├── app/                    # Expo Router pages
├── components/             # UI components (shared across platforms)
├── lib/
│   ├── domain/            # Pure business logic (validasi, kalkulasi)
│   ├── queries/           # TanStack Query hooks (data fetching)
│   ├── stores/            # Zustand stores (UI state)
│   └── supabase/          # Supabase client & types
└── types/                 # TypeScript type definitions
```

## Components and Interfaces

### Domain Layer (Pure Business Logic)

```typescript
// lib/domain/transaction.ts
interface TransactionInput {
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  date: string; // ISO date string
  description?: string;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function validateTransaction(input: TransactionInput): ValidationResult;
function calculateBalance(transactions: Transaction[]): number;
```

```typescript
// lib/domain/budget.ts
interface BudgetInput {
  categoryId: string;
  amount: number;
  period: string; // format: "YYYY-MM"
}

interface BudgetStatus {
  budgetAmount: number;
  spent: number;
  percentage: number;
  status: 'normal' | 'warning' | 'exceeded';
}

function validateBudget(input: BudgetInput): ValidationResult;
function calculateBudgetStatus(budget: Budget, expenses: Transaction[]): BudgetStatus;
```

```typescript
// lib/domain/category.ts
interface CategoryInput {
  name: string;
  type: 'income' | 'expense';
}

function validateCategory(input: CategoryInput, existingCategories: Category[]): ValidationResult;
function canDeleteCategory(categoryId: string, transactions: Transaction[]): { allowed: boolean; reason?: string };
```

```typescript
// lib/domain/filter.ts
interface TransactionFilter {
  type?: 'income' | 'expense';
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  searchQuery?: string;
}

function filterTransactions(transactions: Transaction[], filter: TransactionFilter): Transaction[];
function searchTransactions(transactions: Transaction[], query: string): Transaction[];
```

```typescript
// lib/domain/summary.ts
interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  expenseByCategory: Record<string, number>;
  incomeByCategory: Record<string, number>;
}

function calculateSummary(transactions: Transaction[], period: string): FinancialSummary;
```

### Query Layer (Data Access)

```typescript
// lib/queries/useTransactions.ts
function useTransactions(filter?: TransactionFilter): UseQueryResult<Transaction[]>;
function useAddTransaction(): UseMutationResult;
function useDeleteTransaction(): UseMutationResult;

// lib/queries/useCategories.ts
function useCategories(type?: 'income' | 'expense'): UseQueryResult<Category[]>;
function useAddCategory(): UseMutationResult;
function useDeleteCategory(): UseMutationResult;

// lib/queries/useBudgets.ts
function useBudgets(period: string): UseQueryResult<Budget[]>;
function useSetBudget(): UseMutationResult;
function useBudgetStatuses(period: string): UseQueryResult<BudgetStatus[]>;
```

### UI Components

```
components/
├── transactions/
│   ├── TransactionForm.tsx      # Form input transaksi
│   ├── TransactionList.tsx      # Daftar transaksi
│   ├── TransactionItem.tsx      # Item tunggal transaksi
│   └── TransactionFilter.tsx    # Filter & search UI
├── categories/
│   ├── CategoryList.tsx         # Daftar kategori
│   ├── CategoryForm.tsx         # Form tambah kategori
│   └── CategoryPicker.tsx       # Picker untuk form transaksi
├── budgets/
│   ├── BudgetList.tsx           # Daftar budget per kategori
│   ├── BudgetForm.tsx           # Form set budget
│   └── BudgetProgressBar.tsx    # Visual progress budget
├── summary/
│   ├── BalanceCard.tsx          # Kartu saldo
│   ├── SummaryChart.tsx         # Chart ringkasan
│   └── PeriodPicker.tsx         # Pemilih periode
└── shared/
    ├── ErrorMessage.tsx         # Komponen pesan error
    ├── EmptyState.tsx           # State kosong
    └── LoadingSpinner.tsx       # Loading indicator
```

## Data Models

### Database Schema (Supabase/PostgreSQL)

```sql
-- Users table (managed by Supabase Auth)
-- auth.users already exists

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, name, type)
);

-- Transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category_id UUID NOT NULL REFERENCES categories(id),
  date DATE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Budgets table
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  period TEXT NOT NULL, -- format: "YYYY-MM"
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, category_id, period)
);

-- Indexes for performance
CREATE INDEX idx_transactions_user_date ON transactions(user_id, date DESC);
CREATE INDEX idx_transactions_user_category ON transactions(user_id, category_id);
CREATE INDEX idx_budgets_user_period ON budgets(user_id, period);
CREATE INDEX idx_categories_user_type ON categories(user_id, type);
```

### Row Level Security (RLS)

```sql
-- Enable RLS on all tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users can manage own categories"
  ON categories FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own transactions"
  ON transactions FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own budgets"
  ON budgets FOR ALL USING (auth.uid() = user_id);
```

### TypeScript Types

```typescript
interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  date: string;
  description?: string;
  createdAt: string;
}

interface Category {
  id: string;
  userId: string;
  name: string;
  type: 'income' | 'expense';
  isDefault: boolean;
  createdAt: string;
}

interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  amount: number;
  period: string; // "YYYY-MM"
  createdAt: string;
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Transaction validation correctness

*For any* TransactionInput, `validateTransaction` SHALL return `valid: true` if and only if the amount is greater than zero AND a categoryId is provided. Otherwise it SHALL return `valid: false` with appropriate error messages.

**Validates: Requirements 1.1, 1.2, 1.3**

### Property 2: Transaction list ordering

*For any* list of transactions, when sorted for display, each transaction's date SHALL be greater than or equal to the date of the transaction that follows it (descending order).

**Validates: Requirements 1.4**

### Property 3: Balance invariant on transaction deletion

*For any* list of transactions and any single transaction removed from that list, the new balance SHALL differ from the original balance by exactly the removed transaction's amount (subtracted if income, added if expense).

**Validates: Requirements 1.5**

### Property 4: Category validation - uniqueness enforcement

*For any* CategoryInput and existing category list, `validateCategory` SHALL return `valid: true` if and only if no existing category has the same name (case-insensitive) AND the same type. A category with the same name but different type SHALL be accepted.

**Validates: Requirements 2.3, 2.4**

### Property 5: Category deletion protection

*For any* category and transaction list, `canDeleteCategory` SHALL return `allowed: false` if and only if at least one transaction in the list references that category's ID.

**Validates: Requirements 2.5**

### Property 6: Budget status calculation correctness

*For any* budget amount (> 0) and total expenses (>= 0), `calculateBudgetStatus` SHALL return:
- `percentage` equal to `(spent / budgetAmount) * 100`
- `status: 'normal'` when percentage < 80
- `status: 'warning'` when percentage >= 80 AND percentage <= 100
- `status: 'exceeded'` when percentage > 100

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

### Property 7: Financial summary period correctness

*For any* list of transactions and any period string, `calculateSummary` SHALL:
- Include only transactions whose date falls within the specified period
- Return `totalIncome` equal to the sum of all income transaction amounts in that period
- Return `totalExpense` equal to the sum of all expense transaction amounts in that period
- Return `balance` equal to `totalIncome - totalExpense`
- Return `expenseByCategory` where the sum of all category values equals `totalExpense`
- Return `incomeByCategory` where the sum of all category values equals `totalIncome`

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

### Property 8: Filter correctness

*For any* list of transactions and any TransactionFilter, `filterTransactions` SHALL return only transactions that satisfy ALL active filter criteria:
- If `type` is set: every result has matching type
- If `categoryId` is set: every result has matching categoryId
- If `dateFrom`/`dateTo` is set: every result's date is within range (inclusive)
- If `searchQuery` is set: every result's description contains the query (case-insensitive)

Additionally, no transaction that satisfies all filter criteria SHALL be excluded from the results.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

## Error Handling

### Client-Side Validation Errors

| Scenario | Handling |
|----------|----------|
| Amount <= 0 | Tampilkan pesan error inline di form, disable submit button |
| Category tidak dipilih | Tampilkan pesan error inline, highlight field |
| Nama kategori duplikat | Tampilkan pesan error bahwa nama sudah digunakan |
| Budget amount <= 0 | Tampilkan pesan error inline di form |
| Hapus kategori yang masih digunakan | Tampilkan dialog konfirmasi dengan penjelasan |

### Network/Server Errors

| Scenario | Handling |
|----------|----------|
| Gagal menyimpan ke Supabase | Tampilkan toast error, data tetap di memory via TanStack Query cache, retry otomatis |
| Gagal memuat data | Tampilkan error state dengan tombol retry |
| Session expired | Redirect ke halaman login |
| Network offline | Tampilkan banner offline, queue mutations untuk retry saat online |

### Error Flow

```mermaid
flowchart TD
    A[User Action] --> B{Client Validation}
    B -->|Invalid| C[Show Inline Error]
    B -->|Valid| D[Send to Supabase]
    D --> E{Server Response}
    E -->|Success| F[Update Cache & UI]
    E -->|Error| G{Error Type}
    G -->|Network| H[Queue for Retry + Toast]
    G -->|Auth| I[Redirect to Login]
    G -->|Constraint| J[Show Specific Error]
```

### Data Integrity

- Database constraints (CHECK, UNIQUE, FOREIGN KEY) sebagai last line of defense
- Client-side validation sebagai first line untuk UX yang responsif
- TanStack Query optimistic updates dengan rollback on error
- RLS memastikan user tidak bisa akses data user lain

## Testing Strategy

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (TypeScript PBT library)

Property-based tests akan digunakan untuk memvalidasi semua pure business logic functions di `lib/domain/`. Setiap property test dikonfigurasi dengan minimum 100 iterasi.

**Target functions untuk PBT:**
- `validateTransaction` — Property 1
- Sort/ordering logic — Property 2
- `calculateBalance` — Property 3
- `validateCategory` — Property 4
- `canDeleteCategory` — Property 5
- `calculateBudgetStatus` — Property 6
- `calculateSummary` — Property 7
- `filterTransactions` — Property 8

**Tag format**: `Feature: budget-tracker, Property {number}: {property_text}`

### Unit Tests (Example-Based)

- Kategori bawaan tersedia saat user baru (Requirements 2.1, 2.2)
- Filter tanpa hasil menampilkan pesan kosong (Requirement 5.5)
- Error handling saat gagal menyimpan (Requirement 6.3)
- Transaksi tanpa category ditolak (Requirement 1.3)

### Integration Tests

- CRUD operations terhadap Supabase (Requirement 6.1)
- Data loading saat app startup (Requirement 6.2)
- RLS enforcement — user tidak bisa akses data user lain

### Test Structure

```
__tests__/
├── domain/
│   ├── transaction.property.test.ts   # Properties 1, 2, 3
│   ├── category.property.test.ts      # Properties 4, 5
│   ├── budget.property.test.ts        # Property 6
│   ├── summary.property.test.ts       # Property 7
│   └── filter.property.test.ts        # Property 8
├── unit/
│   ├── defaultCategories.test.ts
│   └── errorHandling.test.ts
└── integration/
    ├── supabase.test.ts
    └── auth.test.ts
```

### Test Runner

- **Vitest** sebagai test runner (fast, native TypeScript support, compatible dengan Expo)
- Property tests menggunakan `fast-check` dengan `fc.assert` dan minimum `numRuns: 100`
