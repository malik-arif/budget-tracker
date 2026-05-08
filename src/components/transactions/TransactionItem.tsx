import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { Transaction } from '@/types/database';

interface TransactionItemProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
}

/**
 * Format amount as Indonesian Rupiah: Rp X.XXX
 */
function formatCurrency(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

/**
 * Format date string for display (DD/MM/YYYY)
 */
function formatDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

export default function TransactionItem({
  transaction,
  onDelete,
}: TransactionItemProps) {
  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? styles.amountIncome : styles.amountExpense;
  const prefix = isIncome ? '+' : '-';

  return (
    <View style={styles.container} accessibilityRole="summary">
      <View style={styles.content}>
        <View style={styles.row}>
          <View
            style={[
              styles.typeIndicator,
              isIncome ? styles.indicatorIncome : styles.indicatorExpense,
            ]}
          />
          <View style={styles.details}>
            <Text style={[styles.amount, amountColor]}>
              {prefix} {formatCurrency(transaction.amount)}
            </Text>
            {transaction.description ? (
              <Text style={styles.description} numberOfLines={1}>
                {transaction.description}
              </Text>
            ) : null}
            <Text style={styles.date}>{formatDate(transaction.date)}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(transaction.id)}
        accessibilityRole="button"
        accessibilityLabel={`Hapus transaksi ${formatCurrency(transaction.amount)}`}
        accessibilityHint="Menghapus transaksi ini dari daftar"
      >
        <Text style={styles.deleteText}>Hapus</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  indicatorIncome: {
    backgroundColor: '#059669',
  },
  indicatorExpense: {
    backgroundColor: '#DC2626',
  },
  details: {
    flex: 1,
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
  },
  amountIncome: {
    color: '#059669',
  },
  amountExpense: {
    color: '#DC2626',
  },
  description: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  date: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FEF2F2',
  },
  deleteText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
  },
});
