import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native';
import TransactionFilter from '@/components/transactions/TransactionFilter';
import TransactionList from '@/components/transactions/TransactionList';
import { useTransactions, useDeleteTransaction } from '@/lib/queries/useTransactions';
import { useFilterStore } from '@/lib/stores/filterStore';

export default function TransactionsPage() {
  const router = useRouter();
  const { filter } = useFilterStore();
  const { data: transactions = [], isLoading } = useTransactions(filter);
  const deleteTransaction = useDeleteTransaction();

  const handleDelete = (id: string) => {
    deleteTransaction.mutate(id);
  };

  return (
    <SafeAreaView style={styles.container}>
      <TransactionFilter />
      <TransactionList
        transactions={transactions}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
      {/* FAB - Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/transaction/add')}
        accessibilityRole="button"
        accessibilityLabel="Tambah transaksi baru"
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0D9488',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '600',
    lineHeight: 30,
  },
});
