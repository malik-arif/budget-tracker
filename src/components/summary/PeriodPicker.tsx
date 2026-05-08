import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { usePeriodStore } from '@/lib/stores/periodStore';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

/**
 * Formats a period string "YYYY-MM" into a readable Indonesian format (e.g., "Mei 2026").
 */
function formatPeriod(period: string): string {
  const [yearStr, monthStr] = period.split('-');
  const monthIndex = parseInt(monthStr, 10) - 1;
  const monthName = MONTH_NAMES[monthIndex] ?? monthStr;
  return `${monthName} ${yearStr}`;
}

export default function PeriodPicker() {
  const { period, nextMonth, previousMonth } = usePeriodStore();

  return (
    <View style={styles.container} accessibilityRole="toolbar">
      <TouchableOpacity
        onPress={previousMonth}
        style={styles.arrowButton}
        accessibilityLabel="Bulan sebelumnya"
        accessibilityRole="button"
      >
        <Text style={styles.arrowText}>‹</Text>
      </TouchableOpacity>

      <Text style={styles.periodText} accessibilityRole="text">
        {formatPeriod(period)}
      </Text>

      <TouchableOpacity
        onPress={nextMonth}
        style={styles.arrowButton}
        accessibilityLabel="Bulan berikutnya"
        accessibilityRole="button"
      >
        <Text style={styles.arrowText}>›</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 16,
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    fontSize: 22,
    color: '#374151',
    fontWeight: '600',
  },
  periodText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    minWidth: 140,
    textAlign: 'center',
  },
});
