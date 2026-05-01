import { Slot, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { AppProvider, useApp } from '../contexts/AppContext';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { OfflineBanner } from '../components/OfflineBanner';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const { setOffline } = useApp();
  const { isOnline } = useNetworkStatus();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    setOffline(!isOnline);
  }, [isOnline]);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      if (user.role === 'admin') {
        router.replace('/(admin-tabs)/dashboard');
      } else {
        router.replace('/(tabs)/');
      }
    }
  }, [user, segments, isLoading]);

  return (
    <View style={{ flex: 1 }}>
      <OfflineBanner visible={!isOnline} />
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
