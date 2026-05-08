import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useBudgets, useBudgetStatuses } from '@/lib/queries/useBudgets';
import { useCategories } from '@/lib/queries/useCategories';
import { usePeriodStore } from '@/lib/stores/periodStore';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorMessage from '@/components/shared/ErrorMessage';
import EmptyState from '@/components/shared/EmptyState';
import BudgetProgressBar from '@/components/budgets/BudgetProgressBar';
import type { BudgetStatus } from '@/types/domain';
import type { Budget, Category } from '@/types/database';

interface BudgetItemData {
  budget: Budget;
  status: BudgetStatus;
  categoryName: string;
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function getStatusLabel(status: 'normal' | 'warning' | 'exceeded'): string {
  switch (status) {
    case 'normal':
      return 'Normal';
    case 'warning':
      return 'Hampir habis';
    case 'exceeded':
      return 'Terlampaui';
  }
}

export default function BudgetList() {
  const period = usePeriodStore((state) => state.period);
  const {
    data: budgets = [],
    isLoading: budgetsLoading,
    isError: budgetsError,
    error: budgetsErr,
    refetch: refetchBudgets,
  } = useBudgets(period);
  const {
    data: statuses = [],
    isLoading: statusesLoading,
    isError: statusesError,
    error: statusesErr,
    refetch: refetchStatuses,
  } = useBudgetStatuses(period);
  const { data: categories = [] } = useCategories('expense');

  const isLoading = budgetsLoading || statusesLoading;
  const isError = budgetsError || statusesError;
  const error = budgetsErr || statusesErr;

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError) {
    return (
      <ErrorMessage
        message={error?.message ?? 'Gagal memuat data anggaran'}
        onRetry={() => {
          refetchBudgets();
          refetchStatuses();
        }}
      />
    );
  }

  if (budgets.length === 0) {
    return (
      <EmptyState
        message="Belum ada anggaran yang ditetapkan untuk periode ini"
        icon="💰"
      />
    );
  }

  // Build category lookup map
  const categoryMap = new Map<string, Category>();
  categories.forEach((cat) => categoryMap.set(cat.id, cat));

  // Combine budgets with statuses and category names
  const items: BudgetItemData[] = budgets.map((budget, index) => ({
    budget,
    status: statuses[index] ?? {
      budgetAmount: budget.amount,
      spent: 0,
      percentage: 0,
      status: 'normal' as const,
    },
    categoryName: categoryMap.get(budget.categoryId)?.name ?? 'Kategori tidak dikenal',
  }));

  const renderItem = ({ item }: { item: BudgetItemData }) => (
    <View style={styles.budgetItem} accessibilityRole="summary">
      <View style={styles.budgetHeader}>
        <Text style={styles.categoryName}>{item.categoryName}</Text>
        <View
          style={[
            styles.statusBadge,
            item.status.status === 'normal' && styles.statusBadgeNormal,
            item.status.status === 'warning' && styles.statusBadgeWarning,
            item.status.status === 'exceeded' && styles.statusBadgeExceeded,
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              item.status.status === 'normal' && styles.statusTextNormal,
              item.status.status === 'warning' && styles.statusTextWarning,
              item.status.status === 'exceeded' && styles.statusTextExceeded,
            ]}
          >
            {getStatusLabel(item.status.status)}
          </Text>
        </View>
      </View>

      <BudgetProgressBar
        percentage={item.status.percentage}
        status={item.status.status}
      />

      <View style={styles.amountRow}>
        <Text style={styles.spentText}>
          {formatRupiah(item.status.spent)}
        </Text>
        <Text style={styles.budgetAmountText}>
          / {formatRupiah(item.status.budgetAmount)}
        </Text>
      </View>
    </View>
  );

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.budget.id}
      renderItem={renderItem}
      contentContainerStyle={styles.listContainer}
      accessibilityRole="list"
      accessibilityLabel="Daftar anggaran"
    />
  );
}

const styles = StyleSheet.create({
  listContainer: {
    padding: 16,
    gap: 12,
  },
  budgetItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusBadgeNormal: {
    backgroundColor: '#D1FAE5',
  },
  statusBadgeWarning: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeExceeded: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusTextNormal: {
    color: '#059669',
  },
  statusTextWarning: {
    color: '#D97706',
  },
  statusTextExceeded: {
    color: '#DC2626',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  spentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  budgetAmountText: {
    fontSize: 13,
    color: '#6B7280',
    marginLeft: 4,
  },
});
