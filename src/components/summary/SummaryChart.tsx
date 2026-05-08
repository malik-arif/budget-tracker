import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Category } from '@/types/database';
import type { FinancialSummary } from '@/types/domain';
import EmptyState from '@/components/shared/EmptyState';

interface SummaryChartProps {
  summary: FinancialSummary;
  categories: Category[];
}

/**
 * Formats a number as Indonesian Rupiah (Rp X.XXX).
 */
function formatRupiah(amount: number): string {
  const formatted = amount.toLocaleString('id-ID');
  return `Rp ${formatted}`;
}

interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  amount: number;
  percentage: number;
}

/**
 * Builds a sorted list of category breakdown items from a Record<categoryId, amount>.
 */
function buildBreakdown(
  byCategory: Record<string, number>,
  total: number,
  categories: Category[]
): CategoryBreakdownItem[] {
  const items: CategoryBreakdownItem[] = Object.entries(byCategory).map(
    ([categoryId, amount]) => {
      const category = categories.find((c) => c.id === categoryId);
      return {
        categoryId,
        name: category?.name ?? 'Tidak diketahui',
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0,
      };
    }
  );

  // Sort descending by amount
  items.sort((a, b) => b.amount - a.amount);
  return items;
}

function CategoryBar({ item }: { item: CategoryBreakdownItem }) {
  return (
    <View
      style={styles.barItem}
      accessibilityLabel={`${item.name}: ${formatRupiah(item.amount)}, ${Math.round(item.percentage)} persen`}
    >
      <View style={styles.barHeader}>
        <Text style={styles.categoryName}>{item.name}</Text>
        <Text style={styles.categoryAmount}>{formatRupiah(item.amount)}</Text>
      </View>
      <View style={styles.barTrack}>
        <View
          style={[styles.barFill, { width: `${Math.min(item.percentage, 100)}%` }]}
        />
      </View>
      <Text style={styles.percentageText}>{Math.round(item.percentage)}%</Text>
    </View>
  );
}

export default function SummaryChart({ summary, categories }: SummaryChartProps) {
  const expenseItems = buildBreakdown(
    summary.expenseByCategory,
    summary.totalExpense,
    categories
  );
  const incomeItems = buildBreakdown(
    summary.incomeByCategory,
    summary.totalIncome,
    categories
  );

  const hasData = expenseItems.length > 0 || incomeItems.length > 0;

  if (!hasData) {
    return (
      <EmptyState
        message="Tidak ada data transaksi untuk periode ini"
        icon="📊"
      />
    );
  }

  return (
    <View style={styles.container}>
      {expenseItems.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Pengeluaran per Kategori
          </Text>
          {expenseItems.map((item) => (
            <CategoryBar key={item.categoryId} item={item} />
          ))}
        </View>
      )}

      {incomeItems.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Pemasukan per Kategori
          </Text>
          {incomeItems.map((item) => (
            <CategoryBar key={item.categoryId} item={item} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  barItem: {
    gap: 4,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  categoryAmount: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '600',
  },
  barTrack: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#0D9488',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    color: '#6B7280',
  },
});
