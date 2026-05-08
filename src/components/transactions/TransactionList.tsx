import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import TransactionItem from '@/components/transactions/TransactionItem';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import type { Transaction } from '@/types/database';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export default function TransactionList({
  transactions,
  onDelete,
  isLoading = false,
}: TransactionListProps) {
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (transactions.length === 0) {
    return (
      <EmptyState message="Tidak ada transaksi yang ditemukan" icon="💸" />
    );
  }

  return (
    <FlatList
      style={styles.list}
      data={transactions}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TransactionItem transaction={item} onDelete={onDelete} />
      )}
      accessibilityRole="list"
      accessibilityLabel="Daftar transaksi"
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
});
