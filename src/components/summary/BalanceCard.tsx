import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface BalanceCardProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
}

/**
 * Formats a number as Indonesian Rupiah (Rp X.XXX).
 */
function formatRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('id-ID');
  const sign = amount < 0 ? '-' : '';
  return `${sign}Rp ${formatted}`;
}

export default function BalanceCard({
  balance,
  totalIncome,
  totalExpense,
}: BalanceCardProps) {
  const balanceColor = balance >= 0 ? '#059669' : '#DC2626';

  return (
    <View
      style={styles.card}
      accessibilityRole="summary"
      accessibilityLabel={`Saldo ${formatRupiah(balance)}, total pemasukan ${formatRupiah(totalIncome)}, total pengeluaran ${formatRupiah(totalExpense)}`}
    >
      <Text style={styles.label}>Saldo</Text>
      <Text
        style={[styles.balance, { color: balanceColor }]}
        accessibilityRole="text"
      >
        {formatRupiah(balance)}
      </Text>

      <View style={styles.row}>
        <View style={styles.statItem}>
          <Text style={styles.arrowIncome}>↑</Text>
          <View>
            <Text style={styles.statLabel}>Pemasukan</Text>
            <Text style={styles.incomeAmount}>{formatRupiah(totalIncome)}</Text>
          </View>
        </View>

        <View style={styles.statItem}>
          <Text style={styles.arrowExpense}>↓</Text>
          <View>
            <Text style={styles.statLabel}>Pengeluaran</Text>
            <Text style={styles.expenseAmount}>
              {formatRupiah(totalExpense)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  balance: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arrowIncome: {
    fontSize: 20,
    color: '#059669',
  },
  arrowExpense: {
    fontSize: 20,
    color: '#DC2626',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  incomeAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
  },
});
