import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native';
import CategoryForm from '@/components/categories/CategoryForm';
import CategoryList from '@/components/categories/CategoryList';

export default function CategoriesPage() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <CategoryForm />
        <View style={styles.listContainer}>
          <CategoryList />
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
