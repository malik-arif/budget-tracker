import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface BudgetProgressBarProps {
  percentage: number;
  status: 'normal' | 'warning' | 'exceeded';
}

const STATUS_COLORS = {
  normal: '#059669',
  warning: '#D97706',
  exceeded: '#DC2626',
} as const;

export default function BudgetProgressBar({
  percentage,
  status,
}: BudgetProgressBarProps) {
  const color = STATUS_COLORS[status];
  // Cap visual width at 100%, but show actual percentage in text
  const barWidth = Math.min(percentage, 100);

  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(percentage),
      }}
      accessibilityLabel={`Penggunaan anggaran ${Math.round(percentage)} persen`}
    >
      <View style={styles.barContainer}>
        <View
          style={[
            styles.barFill,
            { width: `${barWidth}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={[styles.percentageText, { color }]}>
        {Math.round(percentage)}%
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  barContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 13,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
});
