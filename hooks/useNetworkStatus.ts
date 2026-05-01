import { useState, useEffect } from 'react';
import { Platform } from 'react-native';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Web: use navigator.onLine
    if (Platform.OS === 'web') {
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      setIsOnline(navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }

    // Native: use expo-network dynamically to avoid web bundling issues
    let unsubscribe: (() => void) | undefined;
    import('expo-network').then(({ getNetworkStateAsync, addNetworkStateListener }) => {
      getNetworkStateAsync().then((state) => {
        setIsOnline(state.isConnected ?? true);
      });
      const sub = addNetworkStateListener((state) => {
        setIsOnline(state.isConnected ?? true);
      });
      unsubscribe = () => sub.remove();
    }).catch(() => {
      // expo-network not available, assume online
      setIsOnline(true);
    });

    return () => unsubscribe?.();
  }, []);

  return { isOnline };
}
