import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { validateTransaction } from '@/lib/domain/transaction';
import { useCategories } from '@/lib/queries/useCategories';
import type { TransactionInput } from '@/types/domain';

interface TransactionFormProps {
  onSubmit: (input: TransactionInput) => void;
  isLoading?: boolean;
}

function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function TransactionForm({
  onSubmit,
  isLoading = false,
}: TransactionFormProps) {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const { data: categories = [] } = useCategories(type);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const handleTypeChange = (newType: 'income' | 'expense') => {
    setType(newType);
    setCategoryId('');
  };

  const handleSubmit = () => {
    const input: TransactionInput = {
      amount: parseFloat(amount) || 0,
      type,
      categoryId,
      date,
      description: description.trim() || undefined,
    };

    const result = validateTransaction(input);

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors([]);
    onSubmit(input);
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Amount */}
      <View style={styles.field}>
        <Text style={styles.label}>Jumlah</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="Jumlah"
          keyboardType="numeric"
          accessibilityLabel="Jumlah transaksi"
          accessibilityHint="Masukkan jumlah transaksi dalam angka"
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
            onPress={() => handleTypeChange('income')}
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
            onPress={() => handleTypeChange('expense')}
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

      {/* Category Picker */}
      <View style={styles.field}>
        <Text style={styles.label}>Kategori</Text>
        <View style={styles.categoryList}>
          {filteredCategories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryButton,
                categoryId === cat.id && styles.categoryButtonActive,
              ]}
              onPress={() => setCategoryId(cat.id)}
              accessibilityRole="button"
              accessibilityLabel={`Kategori ${cat.name}`}
              accessibilityState={{ selected: categoryId === cat.id }}
            >
              <Text
                style={[
                  styles.categoryText,
                  categoryId === cat.id && styles.categoryTextActive,
                ]}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
          {filteredCategories.length === 0 && (
            <Text style={styles.emptyCategory}>
              Tidak ada kategori tersedia
            </Text>
          )}
        </View>
      </View>

      {/* Date */}
      <View style={styles.field}>
        <Text style={styles.label}>Tanggal</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          accessibilityLabel="Tanggal transaksi"
          accessibilityHint="Masukkan tanggal dalam format YYYY-MM-DD"
        />
      </View>

      {/* Description */}
      <View style={styles.field}>
        <Text style={styles.label}>Deskripsi</Text>
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="Deskripsi (opsional)"
          accessibilityLabel="Deskripsi transaksi"
          accessibilityHint="Masukkan deskripsi opsional untuk transaksi"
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
        style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={isLoading}
        accessibilityRole="button"
        accessibilityLabel="Simpan Transaksi"
        accessibilityState={{ disabled: isLoading }}
      >
        <Text style={styles.submitText}>
          {isLoading ? 'Menyimpan...' : 'Simpan Transaksi'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  field: {
    marginBottom: 16,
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
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  categoryButtonActive: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },
  categoryText: {
    fontSize: 13,
    color: '#374151',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  emptyCategory: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 13,
    color: '#DC2626',
    marginBottom: 4,
  },
  submitButton: {
    backgroundColor: '#0D9488',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
