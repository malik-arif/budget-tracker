import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { signOut } from '@/lib/supabase/auth';

function LogoutButton() {
  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      // Auth state change listener will handle redirect
    }
  };

  return (
    <TouchableOpacity
      onPress={handleLogout}
      style={styles.logoutButton}
      accessibilityRole="button"
      accessibilityLabel="Keluar"
    >
      <Text style={styles.logoutText}>Keluar</Text>
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#0D9488',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E7EB',
        },
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTintColor: '#111827',
        headerRight: () => <LogoutButton />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Transaksi',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>💳</Text>,
        }}
      />
      <Tabs.Screen
        name="budgets"
        options={{
          title: 'Anggaran',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>💰</Text>,
        }}
      />
      <Tabs.Screen
        name="summary"
        options={{
          title: 'Ringkasan',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📊</Text>,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    marginRight: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FEF2F2',
  },
  logoutText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
  },
});
