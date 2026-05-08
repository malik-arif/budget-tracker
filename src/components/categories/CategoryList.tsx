import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SectionList,
  StyleSheet,
  Alert,
} from 'react-native';
import { useCategories, useDeleteCategory } from '@/lib/queries/useCategories';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorMessage from '@/components/shared/ErrorMessage';
import EmptyState from '@/components/shared/EmptyState';
import type { Category } from '@/types/database';

interface CategorySection {
  title: string;
  data: Category[];
}

export default function CategoryList() {
  const { data: categories = [], isLoading, isError, error, refetch } = useCategories();
  const deleteCategory = useDeleteCategory();
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError) {
    return (
      <ErrorMessage
        message={error?.message ?? 'Gagal memuat kategori'}
        onRetry={() => refetch()}
      />
    );
  }

  if (categories.length === 0) {
    return <EmptyState message="Belum ada kategori" icon="📂" />;
  }

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  const sections: CategorySection[] = [];
  if (expenseCategories.length > 0) {
    sections.push({ title: 'Pengeluaran', data: expenseCategories });
  }
  if (incomeCategories.length > 0) {
    sections.push({ title: 'Pemasukan', data: incomeCategories });
  }

  const handleDelete = (category: Category) => {
    setDeleteError(null);
    Alert.alert(
      'Hapus Kategori',
      `Apakah Anda yakin ingin menghapus kategori "${category.name}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            deleteCategory.mutate(category.id, {
              onError: (err: Error) => {
                setDeleteError(err.message);
              },
            });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {deleteError && (
        <View style={styles.deleteErrorContainer} accessibilityRole="alert">
          <Text style={styles.deleteErrorText}>{deleteError}</Text>
          <TouchableOpacity
            onPress={() => setDeleteError(null)}
            accessibilityRole="button"
            accessibilityLabel="Tutup pesan error"
          >
            <Text style={styles.dismissText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.categoryItem} accessibilityRole="text">
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{item.name}</Text>
              <View
                style={[
                  styles.typeBadge,
                  item.type === 'income'
                    ? styles.typeBadgeIncome
                    : styles.typeBadgeExpense,
                ]}
              >
                <Text style={styles.typeBadgeText}>
                  {item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                </Text>
              </View>
            </View>
            {!item.isDefault && (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item)}
                accessibilityRole="button"
                accessibilityLabel={`Hapus kategori ${item.name}`}
              >
                <Text style={styles.deleteButtonText}>Hapus</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        accessibilityRole="list"
        accessibilityLabel="Daftar kategori"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  deleteErrorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
  },
  deleteErrorText: {
    fontSize: 13,
    color: '#DC2626',
    flex: 1,
  },
  dismissText: {
    fontSize: 16,
    color: '#DC2626',
    paddingLeft: 8,
  },
  sectionHeader: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    textTransform: 'uppercase',
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  categoryName: {
    fontSize: 15,
    color: '#111827',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  typeBadgeIncome: {
    backgroundColor: '#D1FAE5',
  },
  typeBadgeExpense: {
    backgroundColor: '#FEE2E2',
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#374151',
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FEF2F2',
  },
  deleteButtonText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
  },
});
