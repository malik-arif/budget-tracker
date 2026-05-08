import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useFilterStore } from '@/lib/stores/filterStore';
import { useCategories } from '@/lib/queries/useCategories';

export default function TransactionFilter() {
  const {
    filter,
    setType,
    setCategoryId,
    setDateRange,
    setSearchQuery,
    clearFilters,
  } = useFilterStore();

  const { data: categories = [] } = useCategories();

  const handleTypeSelect = (type: 'income' | 'expense' | undefined) => {
    setType(type);
    // Reset category when type changes since categories are type-specific
    if (type !== filter.type) {
      setCategoryId(undefined);
    }
  };

  const filteredCategories = filter.type
    ? categories.filter((c) => c.type === filter.type)
    : categories;

  const hasActiveFilters =
    filter.type !== undefined ||
    filter.categoryId !== undefined ||
    filter.dateFrom !== undefined ||
    filter.dateTo !== undefined ||
    (filter.searchQuery !== undefined && filter.searchQuery !== '');

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View style={styles.field}>
        <TextInput
          style={styles.searchInput}
          value={filter.searchQuery ?? ''}
          onChangeText={(text) =>
            setSearchQuery(text === '' ? undefined : text)
          }
          placeholder="Cari deskripsi..."
          accessibilityLabel="Cari transaksi berdasarkan deskripsi"
          accessibilityHint="Ketik kata kunci untuk mencari transaksi"
        />
      </View>

      {/* Type Selector */}
      <View style={styles.field}>
        <Text style={styles.label}>Tipe</Text>
        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              filter.type === undefined && styles.typeButtonActive,
            ]}
            onPress={() => handleTypeSelect(undefined)}
            accessibilityRole="button"
            accessibilityLabel="Semua tipe"
            accessibilityState={{ selected: filter.type === undefined }}
          >
            <Text
              style={[
                styles.typeText,
                filter.type === undefined && styles.typeTextActive,
              ]}
            >
              Semua
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.typeButton,
              filter.type === 'income' && styles.typeButtonActiveIncome,
            ]}
            onPress={() => handleTypeSelect('income')}
            accessibilityRole="button"
            accessibilityLabel="Filter pemasukan"
            accessibilityState={{ selected: filter.type === 'income' }}
          >
            <Text
              style={[
                styles.typeText,
                filter.type === 'income' && styles.typeTextActive,
              ]}
            >
              Pemasukan
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.typeButton,
              filter.type === 'expense' && styles.typeButtonActiveExpense,
            ]}
            onPress={() => handleTypeSelect('expense')}
            accessibilityRole="button"
            accessibilityLabel="Filter pengeluaran"
            accessibilityState={{ selected: filter.type === 'expense' }}
          >
            <Text
              style={[
                styles.typeText,
                filter.type === 'expense' && styles.typeTextActive,
              ]}
            >
              Pengeluaran
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Picker */}
      <View style={styles.field}>
        <Text style={styles.label}>Kategori</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          <TouchableOpacity
            style={[
              styles.categoryButton,
              filter.categoryId === undefined && styles.categoryButtonActive,
            ]}
            onPress={() => setCategoryId(undefined)}
            accessibilityRole="button"
            accessibilityLabel="Semua kategori"
            accessibilityState={{ selected: filter.categoryId === undefined }}
          >
            <Text
              style={[
                styles.categoryText,
                filter.categoryId === undefined && styles.categoryTextActive,
              ]}
            >
              Semua
            </Text>
          </TouchableOpacity>
          {filteredCategories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryButton,
                filter.categoryId === cat.id && styles.categoryButtonActive,
              ]}
              onPress={() => setCategoryId(cat.id)}
              accessibilityRole="button"
              accessibilityLabel={`Filter kategori ${cat.name}`}
              accessibilityState={{ selected: filter.categoryId === cat.id }}
            >
              <Text
                style={[
                  styles.categoryText,
                  filter.categoryId === cat.id && styles.categoryTextActive,
                ]}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Date Range */}
      <View style={styles.field}>
        <Text style={styles.label}>Rentang Tanggal</Text>
        <View style={styles.dateContainer}>
          <TextInput
            style={styles.dateInput}
            value={filter.dateFrom ?? ''}
            onChangeText={(text) =>
              setDateRange(text === '' ? undefined : text, filter.dateTo)
            }
            placeholder="Dari (YYYY-MM-DD)"
            accessibilityLabel="Tanggal mulai filter"
            accessibilityHint="Masukkan tanggal awal dalam format YYYY-MM-DD"
          />
          <TextInput
            style={styles.dateInput}
            value={filter.dateTo ?? ''}
            onChangeText={(text) =>
              setDateRange(filter.dateFrom, text === '' ? undefined : text)
            }
            placeholder="Sampai (YYYY-MM-DD)"
            accessibilityLabel="Tanggal akhir filter"
            accessibilityHint="Masukkan tanggal akhir dalam format YYYY-MM-DD"
          />
        </View>
      </View>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={clearFilters}
          accessibilityRole="button"
          accessibilityLabel="Hapus semua filter"
        >
          <Text style={styles.clearText}>Hapus Semua Filter</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  typeButtonActive: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },
  typeButtonActiveIncome: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  typeButtonActiveExpense: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  typeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  typeTextActive: {
    color: '#FFFFFF',
  },
  categoryScroll: {
    flexGrow: 0,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },
  categoryText: {
    fontSize: 12,
    color: '#374151',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  dateContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dateInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  clearButton: {
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
});
