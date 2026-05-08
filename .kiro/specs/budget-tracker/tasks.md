# Implementation Plan: Budget Tracker

## Overview

Implementasi aplikasi Budget Tracker menggunakan Expo (React Native + Web) dengan Supabase sebagai backend. Pendekatan implementasi dimulai dari setup project dan database, kemudian domain logic (pure functions), lalu query layer, dan terakhir UI components. Property-based tests digunakan untuk memvalidasi correctness dari domain logic.

## Tasks

- [x] 1. Setup project structure dan konfigurasi dasar
  - [x] 1.1 Inisialisasi Expo project dengan TypeScript dan setup directory structure
    - Buat folder structure: `src/app/`, `src/components/`, `src/lib/domain/`, `src/lib/queries/`, `src/lib/stores/`, `src/lib/supabase/`, `src/types/`
    - Install dependencies: `expo`, `expo-router`, `zustand`, `@tanstack/react-query`, `@supabase/supabase-js`
    - Install dev dependencies: `vitest`, `fast-check`, `typescript`
    - Konfigurasi `tsconfig.json` dengan path aliases
    - _Requirements: 6.1, 6.2_

  - [x] 1.2 Setup Supabase client dan TypeScript types
    - Buat `src/lib/supabase/client.ts` dengan Supabase client initialization
    - Buat `src/types/database.ts` dengan TypeScript interfaces: `Transaction`, `Category`, `Budget`
    - Buat `src/types/domain.ts` dengan domain types: `TransactionInput`, `BudgetInput`, `CategoryInput`, `TransactionFilter`, `ValidationResult`, `BudgetStatus`, `FinancialSummary`
    - _Requirements: 6.1, 6.2_

  - [x] 1.3 Setup database schema di Supabase
    - Buat SQL migration file dengan schema: `categories`, `transactions`, `budgets` tables
    - Tambahkan constraints: CHECK, UNIQUE, FOREIGN KEY sesuai design
    - Tambahkan indexes untuk performance
    - Enable RLS dan buat policies untuk setiap table
    - _Requirements: 6.1_

- [x] 2. Implementasi domain layer — Transaction logic
  - [x] 2.1 Implementasi `validateTransaction` dan `calculateBalance`
    - Buat `src/lib/domain/transaction.ts`
    - Implementasi `validateTransaction(input: TransactionInput): ValidationResult` — validasi amount > 0 dan categoryId tidak kosong
    - Implementasi `calculateBalance(transactions: Transaction[]): number` — hitung total income - total expense
    - _Requirements: 1.1, 1.2, 1.3, 1.5_

  - [x] 2.2 Write property test — Property 1: Transaction validation correctness
    - **Property 1: Transaction validation correctness**
    - **Validates: Requirements 1.1, 1.2, 1.3**
    - Buat `__tests__/domain/transaction.property.test.ts`
    - Generate arbitrary `TransactionInput` dengan fast-check
    - Assert: `valid: true` iff amount > 0 AND categoryId non-empty

  - [x] 2.3 Write property test — Property 3: Balance invariant on transaction deletion
    - **Property 3: Balance invariant on transaction deletion**
    - **Validates: Requirements 1.5**
    - Generate arbitrary list of transactions, remove satu transaction
    - Assert: balance difference === removed amount (subtract if income, add if expense)

- [x] 3. Implementasi domain layer — Transaction ordering dan filter
  - [x] 3.1 Implementasi `filterTransactions` dan `searchTransactions`
    - Buat `src/lib/domain/filter.ts`
    - Implementasi `filterTransactions(transactions, filter): Transaction[]` — filter by type, categoryId, dateFrom, dateTo, searchQuery
    - Implementasi `searchTransactions(transactions, query): Transaction[]` — case-insensitive search pada description
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [x] 3.2 Write property test — Property 2: Transaction list ordering
    - **Property 2: Transaction list ordering**
    - **Validates: Requirements 1.4**
    - Generate arbitrary list of transactions, sort descending by date
    - Assert: setiap transaction[i].date >= transaction[i+1].date

  - [x] 3.3 Write property test — Property 8: Filter correctness
    - **Property 8: Filter correctness**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**
    - Generate arbitrary transactions dan filter criteria
    - Assert: semua hasil memenuhi semua filter criteria aktif, dan tidak ada transaction yang memenuhi criteria tapi tidak ada di hasil

- [x] 4. Implementasi domain layer — Category logic
  - [x] 4.1 Implementasi `validateCategory` dan `canDeleteCategory`
    - Buat `src/lib/domain/category.ts`
    - Implementasi `validateCategory(input, existingCategories): ValidationResult` — cek nama unik (case-insensitive) per type
    - Implementasi `canDeleteCategory(categoryId, transactions): { allowed, reason? }` — cek apakah ada transaksi yang menggunakan kategori
    - _Requirements: 2.3, 2.4, 2.5_

  - [x] 4.2 Write property test — Property 4: Category validation uniqueness enforcement
    - **Property 4: Category validation - uniqueness enforcement**
    - **Validates: Requirements 2.3, 2.4**
    - Generate arbitrary CategoryInput dan existing categories
    - Assert: `valid: true` iff no existing category has same name (case-insensitive) AND same type

  - [x] 4.3 Write property test — Property 5: Category deletion protection
    - **Property 5: Category deletion protection**
    - **Validates: Requirements 2.5**
    - Generate arbitrary category dan transaction list
    - Assert: `allowed: false` iff at least one transaction references the category

- [x] 5. Implementasi domain layer — Budget logic
  - [x] 5.1 Implementasi `validateBudget` dan `calculateBudgetStatus`
    - Buat `src/lib/domain/budget.ts`
    - Implementasi `validateBudget(input: BudgetInput): ValidationResult` — validasi amount > 0
    - Implementasi `calculateBudgetStatus(budget, expenses): BudgetStatus` — hitung percentage, tentukan status (normal/warning/exceeded)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 5.2 Write property test — Property 6: Budget status calculation correctness
    - **Property 6: Budget status calculation correctness**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**
    - Generate arbitrary budget amount (> 0) dan total expenses (>= 0)
    - Assert: percentage === (spent/budgetAmount)*100, status thresholds correct

- [x] 6. Implementasi domain layer — Financial summary
  - [x] 6.1 Implementasi `calculateSummary`
    - Buat `src/lib/domain/summary.ts`
    - Implementasi `calculateSummary(transactions, period): FinancialSummary` — filter by period, hitung totals dan breakdown per category
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 6.2 Write property test — Property 7: Financial summary period correctness
    - **Property 7: Financial summary period correctness**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**
    - Generate arbitrary transactions dan period
    - Assert: hanya transaksi dalam period yang dihitung, totalIncome + totalExpense konsisten dengan balance dan category breakdowns

- [x] 7. Checkpoint — Domain layer
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implementasi query layer (TanStack Query hooks)
  - [x] 8.1 Setup TanStack Query provider dan Supabase auth integration
    - Buat `src/lib/queries/queryClient.ts` dengan QueryClient configuration
    - Buat `src/lib/supabase/auth.ts` dengan auth helper functions
    - Setup QueryClientProvider di app root
    - _Requirements: 6.1, 6.2_

  - [x] 8.2 Implementasi transaction query hooks
    - Buat `src/lib/queries/useTransactions.ts`
    - Implementasi `useTransactions(filter?)` — fetch transactions dari Supabase dengan optional filter
    - Implementasi `useAddTransaction()` — mutation untuk menambah transaksi dengan optimistic update
    - Implementasi `useDeleteTransaction()` — mutation untuk menghapus transaksi dengan optimistic update
    - _Requirements: 1.1, 1.4, 1.5, 6.1_

  - [x] 8.3 Implementasi category query hooks
    - Buat `src/lib/queries/useCategories.ts`
    - Implementasi `useCategories(type?)` — fetch categories, filter by type
    - Implementasi `useAddCategory()` — mutation untuk menambah kategori
    - Implementasi `useDeleteCategory()` — mutation dengan pengecekan `canDeleteCategory` sebelum delete
    - _Requirements: 2.1, 2.2, 2.3, 2.5, 6.1_

  - [x] 8.4 Implementasi budget query hooks
    - Buat `src/lib/queries/useBudgets.ts`
    - Implementasi `useBudgets(period)` — fetch budgets untuk period tertentu
    - Implementasi `useSetBudget()` — mutation untuk set/update budget
    - Implementasi `useBudgetStatuses(period)` — computed query yang menggabungkan budgets dengan expenses untuk menghasilkan BudgetStatus[]
    - _Requirements: 3.1, 3.3, 3.4, 3.5, 6.1_

- [x] 9. Implementasi Zustand stores untuk UI state
  - Buat `src/lib/stores/filterStore.ts` — store untuk menyimpan state filter transaksi aktif
  - Buat `src/lib/stores/periodStore.ts` — store untuk menyimpan period yang dipilih user
  - _Requirements: 4.3, 5.1, 5.2, 5.3, 5.4_

- [x] 10. Implementasi UI — Shared components
  - Buat `src/components/shared/ErrorMessage.tsx` — komponen untuk menampilkan pesan error
  - Buat `src/components/shared/EmptyState.tsx` — komponen untuk state kosong (termasuk filter tanpa hasil)
  - Buat `src/components/shared/LoadingSpinner.tsx` — loading indicator
  - _Requirements: 5.5, 6.3_

- [x] 11. Implementasi UI — Transaction components
  - [x] 11.1 Implementasi TransactionForm
    - Buat `src/components/transactions/TransactionForm.tsx`
    - Form fields: amount (numeric), type (income/expense toggle), category (picker), date (date picker), description (optional text)
    - Client-side validation menggunakan `validateTransaction` dari domain layer
    - Tampilkan inline error messages untuk validasi yang gagal
    - _Requirements: 1.1, 1.2, 1.3_

  - [x] 11.2 Implementasi TransactionList dan TransactionItem
    - Buat `src/components/transactions/TransactionList.tsx` — FlatList/ScrollView dengan transaksi sorted by date desc
    - Buat `src/components/transactions/TransactionItem.tsx` — single transaction row dengan swipe-to-delete atau delete button
    - Tampilkan EmptyState ketika tidak ada transaksi
    - _Requirements: 1.4, 1.5_

  - [x] 11.3 Implementasi TransactionFilter
    - Buat `src/components/transactions/TransactionFilter.tsx`
    - Filter controls: type selector, category picker, date range picker, search input
    - Integrasi dengan filterStore (Zustand) untuk persist filter state
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 12. Implementasi UI — Category components
  - [x] 12.1 Implementasi CategoryList dan CategoryForm
    - Buat `src/components/categories/CategoryList.tsx` — daftar kategori grouped by type
    - Buat `src/components/categories/CategoryForm.tsx` — form untuk menambah kategori baru dengan validasi nama unik
    - Implementasi delete dengan pengecekan `canDeleteCategory` dan tampilkan pesan jika tidak bisa dihapus
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 12.2 Implementasi CategoryPicker
    - Buat `src/components/categories/CategoryPicker.tsx` — picker/dropdown untuk memilih kategori di TransactionForm
    - Filter categories berdasarkan transaction type yang dipilih
    - _Requirements: 1.3, 2.1, 2.2_

- [x] 13. Implementasi UI — Budget components
  - [x] 13.1 Implementasi BudgetList dan BudgetProgressBar
    - Buat `src/components/budgets/BudgetList.tsx` — daftar budget per kategori expense untuk period berjalan
    - Buat `src/components/budgets/BudgetProgressBar.tsx` — visual progress bar dengan warna berbeda untuk normal (hijau), warning (kuning), exceeded (merah)
    - _Requirements: 3.3, 3.4, 3.5_

  - [x] 13.2 Implementasi BudgetForm
    - Buat `src/components/budgets/BudgetForm.tsx` — form untuk set budget per kategori per bulan
    - Client-side validation menggunakan `validateBudget` dari domain layer
    - _Requirements: 3.1, 3.2_

- [x] 14. Implementasi UI — Summary components
  - [x] 14.1 Implementasi BalanceCard dan PeriodPicker
    - Buat `src/components/summary/BalanceCard.tsx` — kartu yang menampilkan balance, total income, total expense
    - Buat `src/components/summary/PeriodPicker.tsx` — month/year picker untuk memilih period
    - _Requirements: 4.1, 4.2, 4.3_

  - [x] 14.2 Implementasi SummaryChart
    - Buat `src/components/summary/SummaryChart.tsx` — chart/breakdown pengeluaran dan pemasukan per kategori
    - Tampilkan data dari `calculateSummary` untuk period yang dipilih
    - _Requirements: 4.4, 4.5_

- [x] 15. Checkpoint — UI components
  - Ensure all tests pass, ask the user if questions arise.

- [x] 16. Implementasi Expo Router pages dan navigasi
  - [x] 16.1 Setup app layout dan navigasi
    - Buat `src/app/_layout.tsx` — root layout dengan QueryClientProvider dan auth check
    - Buat `src/app/(tabs)/_layout.tsx` — tab navigation layout (Transactions, Budgets, Summary)
    - _Requirements: 6.2_

  - [x] 16.2 Implementasi halaman Transactions
    - Buat `src/app/(tabs)/index.tsx` — halaman utama dengan TransactionList, TransactionFilter, dan FAB untuk tambah transaksi
    - Buat `src/app/transaction/add.tsx` — halaman/modal form tambah transaksi
    - Wire semua components dengan query hooks
    - _Requirements: 1.1, 1.4, 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 16.3 Implementasi halaman Categories
    - Buat `src/app/categories.tsx` — halaman manage categories dengan CategoryList dan CategoryForm
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 16.4 Implementasi halaman Budgets
    - Buat `src/app/(tabs)/budgets.tsx` — halaman budget list dengan progress bars dan form set budget
    - _Requirements: 3.1, 3.3, 3.4, 3.5_

  - [x] 16.5 Implementasi halaman Summary
    - Buat `src/app/(tabs)/summary.tsx` — halaman ringkasan keuangan dengan BalanceCard, PeriodPicker, dan SummaryChart
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 17. Implementasi default categories seeding
  - Buat logic untuk seed default categories saat user pertama kali register/login
  - Default expense categories: Makanan, Transportasi, Belanja, Tagihan, Hiburan, Lainnya
  - Default income categories: Gaji, Freelance, Investasi, Lainnya
  - Cek apakah user sudah punya categories sebelum seeding
  - _Requirements: 2.1, 2.2_

- [x] 18. Implementasi error handling dan network resilience
  - Implementasi toast notifications untuk error saat save gagal
  - Implementasi retry logic di TanStack Query untuk network errors
  - Implementasi offline banner detection
  - Implementasi redirect ke login saat session expired
  - _Requirements: 6.3_

- [x] 19. Write integration tests
  - Test CRUD operations untuk transactions, categories, dan budgets terhadap Supabase
  - Test auth flow dan RLS enforcement
  - Test data loading saat app startup
  - _Requirements: 6.1, 6.2_

- [x] 20. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks yang ditandai `*` bersifat opsional dan bisa di-skip untuk MVP yang lebih cepat
- Setiap task mereferensikan requirements spesifik untuk traceability
- Checkpoints memastikan validasi incremental
- Property tests memvalidasi correctness properties universal dari domain logic
- Unit tests memvalidasi contoh spesifik dan edge cases
- Domain layer diimplementasikan terlebih dahulu karena merupakan pure functions yang mudah di-test secara independen
