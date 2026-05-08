import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useCategories } from '@/lib/queries/useCategories';

interface CategoryPickerProps {
  type: 'income' | 'expense';
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function CategoryPicker({
  type,
  selectedId,
  onSelect,
}: CategoryPickerProps) {
  const { data: categories = [] } = useCategories(type);

  if (categories.length === 0) {
    return (
      <View style={styles.emptyContainer} accessibilityRole="text">
        <Text style={styles.emptyText}>Tidak ada kategori tersedia</Text>
      </View>
    );
  }

  return (
    <View
      style={styles.container}
      accessibilityRole="radiogroup"
      accessibilityLabel={`Pilih kategori ${type === 'income' ? 'pemasukan' : 'pengeluaran'}`}
    >
      {categories.map((category) => {
        const isSelected = category.id === selectedId;
        return (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.chip,
              isSelected && styles.chipSelected,
            ]}
            onPress={() => onSelect(category.id)}
            accessibilityRole="radio"
            accessibilityLabel={`Kategori ${category.name}`}
            accessibilityState={{ selected: isSelected }}
          >
            <Text
              style={[
                styles.chipText,
                isSelected && styles.chipTextSelected,
              ]}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emptyContainer: {
    paddingVertical: 8,
  },
  emptyText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },
  chipText: {
    fontSize: 13,
    color: '#374151',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
});
