import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { validateCategory } from '@/lib/domain/category';
import { useCategories, useAddCategory } from '@/lib/queries/useCategories';
import type { CategoryInput } from '@/types/domain';

interface CategoryFormProps {
  onSuccess?: () => void;
}

export default function CategoryForm({ onSuccess }: CategoryFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [errors, setErrors] = useState<string[]>([]);

  const { data: categories = [] } = useCategories();
  const addCategory = useAddCategory();

  const handleSubmit = () => {
    const input: CategoryInput = {
      name: name.trim(),
      type,
    };

    const result = validateCategory(input, categories);

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors([]);
    addCategory.mutate(input, {
      onSuccess: () => {
        setName('');
        setType('expense');
        setErrors([]);
        onSuccess?.();
      },
      onError: (err: Error) => {
        setErrors([err.message]);
      },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tambah Kategori</Text>

      {/* Name Field */}
      <View style={styles.field}>
        <Text style={styles.label}>Nama Kategori</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Nama kategori"
          accessibilityLabel="Nama kategori"
          accessibilityHint="Masukkan nama untuk kategori baru"
        />
      </View>

      {/* Type Toggle */}
      <View style={styles.field}>
        <Text style={styles.label}>Tipe</Text>
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              type === 'income' && styles.toggleButtonActiveIncome,
            ]}
            onPress={() => setType('income')}
            accessibilityRole="button"
            accessibilityLabel="Pemasukan"
            accessibilityState={{ selected: type === 'income' }}
          >
            <Text
              style={[
                styles.toggleText,
                type === 'income' && styles.toggleTextActive,
              ]}
            >
              Pemasukan
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              type === 'expense' && styles.toggleButtonActiveExpense,
            ]}
            onPress={() => setType('expense')}
            accessibilityRole="button"
            accessibilityLabel="Pengeluaran"
            accessibilityState={{ selected: type === 'expense' }}
          >
            <Text
              style={[
                styles.toggleText,
                type === 'expense' && styles.toggleTextActive,
              ]}
            >
              Pengeluaran
            </Text>
          </TouchableOpacity>
        </View>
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
          addCategory.isPending && styles.submitButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={addCategory.isPending}
        accessibilityRole="button"
        accessibilityLabel="Tambah Kategori"
        accessibilityState={{ disabled: addCategory.isPending }}
      >
        <Text style={styles.submitText}>
          {addCategory.isPending ? 'Menyimpan...' : 'Tambah Kategori'}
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
  toggleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  toggleButtonActiveIncome: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  toggleButtonActiveExpense: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  toggleTextActive: {
    color: '#FFFFFF',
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
