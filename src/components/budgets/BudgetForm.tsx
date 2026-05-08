import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { validateBudget } from '@/lib/domain/budget';
import { useSetBudget } from '@/lib/queries/useBudgets';
import { useCategories } from '@/lib/queries/useCategories';
import { usePeriodStore } from '@/lib/stores/periodStore';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import type { BudgetInput } from '@/types/domain';

interface BudgetFormProps {
  onSuccess?: () => void;
}

export default function BudgetForm({ onSuccess }: BudgetFormProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [amountText, setAmountText] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const period = usePeriodStore((state) => state.period);
  const { data: categories = [], isLoading: categoriesLoading } =
    useCategories('expense');
  const setBudget = useSetBudget();

  const handleSubmit = () => {
    const amount = parseFloat(amountText.replace(/\./g, '').replace(',', '.'));

    const input: BudgetInput = {
      categoryId: selectedCategoryId,
      amount: isNaN(amount) ? 0 : amount,
      period,
    };

    const result = validateBudget(input);

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    if (!selectedCategoryId) {
      setErrors(['Pilih kategori terlebih dahulu']);
      return;
    }

    setErrors([]);
    setBudget.mutate(input, {
      onSuccess: () => {
        setSelectedCategoryId('');
        setAmountText('');
        setErrors([]);
        onSuccess?.();
      },
      onError: (err: Error) => {
        setErrors([err.message]);
      },
    });
  };

  if (categoriesLoading) {
    return <LoadingSpinner size="small" />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tetapkan Anggaran</Text>
      <Text style={styles.periodLabel}>Periode: {period}</Text>

      {/* Category Picker */}
      <View style={styles.field}>
        <Text style={styles.label}>Kategori Pengeluaran</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryPickerContainer}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryChip,
                selectedCategoryId === category.id &&
                  styles.categoryChipSelected,
              ]}
              onPress={() => setSelectedCategoryId(category.id)}
              accessibilityRole="button"
              accessibilityLabel={`Kategori ${category.name}`}
              accessibilityState={{ selected: selectedCategoryId === category.id }}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategoryId === category.id &&
                    styles.categoryChipTextSelected,
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {categories.length === 0 && (
          <Text style={styles.hintText}>
            Belum ada kategori pengeluaran
          </Text>
        )}
      </View>

      {/* Amount Field */}
      <View style={styles.field}>
        <Text style={styles.label}>Jumlah Anggaran (Rp)</Text>
        <TextInput
          style={styles.input}
          value={amountText}
          onChangeText={setAmountText}
          placeholder="0"
          keyboardType="numeric"
          accessibilityLabel="Jumlah anggaran"
          accessibilityHint="Masukkan jumlah anggaran dalam Rupiah"
        />
      </View>

      {/* Inline Errors */}
      {errors.length > 0 && (
        <View style={styles.errorContainer} accessibilityRole="alert">
          {errors.map((error, index) => (
            <Text key={index} style={styles.errorText}>
              {error}
            </Text>
          ))}
        </View>
      )}

      {/* Submit Button */}
      <TouchableOpacity
        style={[
          styles.submitButton,
          setBudget.isPending && styles.submitButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={setBudget.isPending}
        accessibilityRole="button"
        accessibilityLabel="Simpan Anggaran"
        accessibilityState={{ disabled: setBudget.isPending }}
      >
        <Text style={styles.submitText}>
          {setBudget.isPending ? 'Menyimpan...' : 'Simpan Anggaran'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  periodLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  categoryPickerContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  categoryChipSelected: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  categoryChipTextSelected: {
    color: '#FFFFFF',
  },
  hintText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 13,
    color: '#DC2626',
    marginBottom: 4,
  },
  submitButton: {
    backgroundColor: '#0D9488',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
