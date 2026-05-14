import { Slot, usePathname, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { AppProvider, useApp } from '../contexts/AppContext';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { Colors } from '../constants/colors';
import { Spacing } from '../constants/spacing';

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const { themeMode, toggleTheme } = useApp();
  const { setOffline } = useApp();
  const { isOnline } = useNetworkStatus();
  const segments = useSegments();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setOffline(!isOnline);
  }, [isOnline]);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup && pathname !== '/(auth)/login') {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      if (user.role === 'admin') {
        if (pathname !== '/(admin-tabs)/dashboard') {
          router.replace('/(admin-tabs)/dashboard');
        }
      } else if (pathname !== '/(tabs)/') {
        router.replace('/(tabs)/');
      }
    }
  }, [user, segments, isLoading, pathname, router]);

  return (
    <View style={{ flex: 1 }}>
      <OfflineBanner visible={!isOnline} />
      <Pressable style={styles.themeToggle} onPress={() => { void toggleTheme(); }}>
        <Text style={styles.themeToggleText}>{themeMode === 'dark' ? '☀ Light' : '🌙 Dark'}</Text>
      </Pressable>
      <Slot />
    </View>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppProvider>
          <RootLayoutNav />
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  themeToggle: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    zIndex: 1000,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: 999,
    backgroundColor: Colors.primary,
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  themeToggleText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 12,
  },
});
