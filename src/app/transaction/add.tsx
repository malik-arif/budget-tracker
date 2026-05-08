import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native';
import TransactionForm from '@/components/transactions/TransactionForm';
import { useAddTransaction } from '@/lib/queries/useTransactions';
import type { TransactionInput } from '@/types/domain';

export default function AddTransactionPage() {
  const router = useRouter();
  const addTransaction = useAddTransaction();

  const handleSubmit = (input: TransactionInput) => {
    addTransaction.mutate(input, {
      onSuccess: () => {
        router.back();
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TransactionForm
          onSubmit={handleSubmit}
          isLoading={addTransaction.isPending}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
  },
});
