import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, router } from 'expo-router';
import { queryClient } from '@/lib/queries/queryClient';
import { getCurrentUser, onAuthStateChange } from '@/lib/supabase/auth';
import { seedDefaultCategories } from '@/lib/supabase/seedCategories';
import Toast from '@/components/shared/Toast';
import OfflineBanner from '@/components/shared/OfflineBanner';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check initial auth state and redirect to login if not authenticated
    getCurrentUser().then((user) => {
      if (user?.id) {
        setIsAuthenticated(true);
        seedDefaultCategories(user.id);
      } else {
        setIsAuthenticated(false);
      }
      setIsReady(true);
    });

    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChange((event, session) => {
      // Invalidate all queries on auth state change to refetch with new user context
      queryClient.invalidateQueries();

      // Seed default categories when user signs in for the first time
      if (event === 'SIGNED_IN' && session?.user?.id) {
        setIsAuthenticated(true);
        seedDefaultCategories(session.user.id);
        router.replace('/');
      }

      // Redirect to login when session expires or user signs out
      if (event === 'SIGNED_OUT' || (event === 'TOKEN_REFRESHED' && !session)) {
        setIsAuthenticated(false);
        router.replace('/login');
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isReady, isAuthenticated]);

  if (!isReady) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <View style={styles.root}>
        <OfflineBanner />
        <View style={styles.content}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="transaction/add"
              options={{
                headerShown: true,
                title: 'Tambah Transaksi',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="categories"
              options={{
                headerShown: true,
                title: 'Kelola Kategori',
              }}
            />
            <Stack.Screen
              name="login"
              options={{
                headerShown: false,
              }}
            />
          </Stack>
        </View>
        <Toast />
      </View>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
