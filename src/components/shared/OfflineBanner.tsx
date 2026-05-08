import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNetworkStore } from '@/lib/stores/networkStore';

export default function OfflineBanner() {
  const isOnline = useNetworkStore((state) => state.isOnline);

  if (isOnline) {
    return null;
  }

  return (
    <View
      style={styles.container}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Text style={styles.text}>⚠️ Anda sedang offline</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  text: {
    color: '#1F2937',
    fontSize: 14,
    fontWeight: '600',
  },
});
