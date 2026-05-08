# Budget Tracker

Aplikasi keuangan pribadi cross-platform (Web, iOS, Android) untuk mencatat transaksi pemasukan dan pengeluaran, mengelola kategori, menetapkan anggaran bulanan per kategori, dan melihat ringkasan keuangan.

## Tech Stack

- **Frontend**: Expo (React Native + Web) dengan TypeScript
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **State Management**: Zustand (UI state) + TanStack Query (server state)
- **Testing**: Vitest + fast-check (property-based testing)
- **Routing**: Expo Router (file-based routing)

## Fitur

- Pencatatan transaksi pemasukan & pengeluaran
- Pengelolaan kategori (default + custom)
- Penetapan anggaran bulanan per kategori dengan progress bar
- Ringkasan keuangan dengan breakdown per kategori
- Filter & pencarian transaksi
- Autentikasi (email/password)
- Row Level Security (data per user terisolasi)

## Prasyarat

- [Node.js](https://nodejs.org/) v18+
- npm atau yarn
- Akun [Supabase](https://supabase.com/) (free tier cukup)
- (Opsional) [Expo Go](https://expo.dev/client) di HP untuk testing mobile

## Instalasi

### 1. Clone repository

```bash
git clone https://github.com/malikarif-dev/budget-tracker.git
cd budget-tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Setup Supabase

1. Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard)
2. Buka **SQL Editor** dan jalankan isi file `supabase/migrations/20240101000000_initial_schema.sql`
3. Buka **Authentication > Providers > Email** dan matikan "Confirm email" (opsional, untuk development)

### 4. Konfigurasi environment variables

Buat file `.env` di root project:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Nilai ini bisa ditemukan di Supabase Dashboard > **Settings > API**.

### 5. Jalankan aplikasi

```bash
# Web
npx expo start --web

# Mobile (scan QR dengan Expo Go)
npx expo start
```

## Testing

```bash
# Jalankan semua tests
npm run test

# Watch mode
npm run test:watch
```

Test suite mencakup:
- **Property-based tests** (8 properties) — memvalidasi correctness domain logic
- **Integration tests** — memvalidasi CRUD operations dan auth flow

## Project Structure

```
src/
├── app/                    # Expo Router pages (file-based routing)
│   ├── _layout.tsx         # Root layout (QueryClientProvider, auth guard)
│   ├── login.tsx           # Halaman login/register
│   ├── categories.tsx      # Halaman kelola kategori
│   ├── transaction/
│   │   └── add.tsx         # Form tambah transaksi
│   └── (tabs)/
│       ├── _layout.tsx     # Tab navigation
│       ├── index.tsx       # Tab Transaksi
│       ├── budgets.tsx     # Tab Anggaran
│       └── summary.tsx     # Tab Ringkasan
├── components/             # UI components
│   ├── transactions/       # TransactionForm, List, Item, Filter
│   ├── categories/         # CategoryList, Form, Picker
│   ├── budgets/            # BudgetList, Form, ProgressBar
│   ├── summary/            # BalanceCard, PeriodPicker, SummaryChart
│   └── shared/             # ErrorMessage, EmptyState, LoadingSpinner, Toast, OfflineBanner
├── lib/
│   ├── domain/             # Pure business logic (validasi, kalkulasi)
│   ├── queries/            # TanStack Query hooks (data fetching)
│   ├── stores/             # Zustand stores (UI state)
│   └── supabase/           # Supabase client, auth, seeding
└── types/                  # TypeScript type definitions

__tests__/
├── domain/                 # Property-based tests
└── integration/            # Integration tests (mocked Supabase)

supabase/
└── migrations/             # SQL schema migrations
```

## Deploy

### Web (Vercel)

```bash
# Build
npx expo export --platform web

# Deploy
npx vercel deploy dist --prod
```

### Mobile (EAS Build)

```bash
# Install EAS CLI
npm install -g eas-cli

# Build APK (Android)
eas build --platform android

# Build IPA (iOS)
eas build --platform ios
```

## Database Schema

Tiga tabel utama dengan Row Level Security:

- **categories** — Kategori transaksi (income/expense)
- **transactions** — Catatan transaksi keuangan
- **budgets** — Anggaran bulanan per kategori

Detail schema ada di `supabase/migrations/20240101000000_initial_schema.sql`.

## Correctness Properties

Aplikasi ini menggunakan property-based testing untuk memvalidasi:

1. Transaction validation correctness
2. Transaction list ordering (date descending)
3. Balance invariant on transaction deletion
4. Category uniqueness enforcement
5. Category deletion protection
6. Budget status calculation correctness
7. Financial summary period correctness
8. Filter correctness

## License

ISC
