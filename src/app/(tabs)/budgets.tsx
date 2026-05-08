import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native';
import PeriodPicker from '@/components/summary/PeriodPicker';
import BudgetForm from '@/components/budgets/BudgetForm';
import BudgetList from '@/components/budgets/BudgetList';

export default function BudgetsPage() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <PeriodPicker />
        <BudgetForm />
        <View style={styles.listContainer}>
          <BudgetList />
        </View>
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
  listContainer: {
    flex: 1,
    marginTop: 8,
  },
});
