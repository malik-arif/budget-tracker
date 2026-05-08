import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native';
import PeriodPicker from '@/components/summary/PeriodPicker';
import BalanceCard from '@/components/summary/BalanceCard';
import SummaryChart from '@/components/summary/SummaryChart';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorMessage from '@/components/shared/ErrorMessage';
import { useTransactions } from '@/lib/queries/useTransactions';
import { useCategories } from '@/lib/queries/useCategories';
import { usePeriodStore } from '@/lib/stores/periodStore';
import { calculateSummary } from '@/lib/domain/summary';

export default function SummaryPage() {
  const period = usePeriodStore((state) => state.period);
  const {
    data: transactions = [],
    isLoading: transactionsLoading,
    isError: transactionsError,
    error: transactionsErr,
    refetch: refetchTransactions,
  } = useTransactions();
  const {
    data: categories = [],
    isLoading: categoriesLoading,
  } = useCategories();

  const isLoading = transactionsLoading || categoriesLoading;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <PeriodPicker />
        <LoadingSpinner />
      </SafeAreaView>
    );
  }

  if (transactionsError) {
    return (
      <SafeAreaView style={styles.container}>
        <PeriodPicker />
        <ErrorMessage
          message={transactionsErr?.message ?? 'Gagal memuat data'}
          onRetry={() => refetchTransactions()}
        />
      </SafeAreaView>
    );
  }

  const summary = calculateSummary(transactions, period);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <PeriodPicker />
        <BalanceCard
          balance={summary.balance}
          totalIncome={summary.totalIncome}
          totalExpense={summary.totalExpense}
        />
        <SummaryChart summary={summary} categories={categories} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
});
