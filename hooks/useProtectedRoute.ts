import { useEffect } from 'react';
import { usePathname, useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';

/**
 * Protected route middleware hook
 * Redirects unauthenticated users to login
 * Redirects non-admin users from admin routes
 */
export function useProtectedRoute(requiredRole?: 'admin') {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      // Redirect to login if not authenticated
      if (!user) {
        if (pathname !== '/(auth)/login') {
          router.replace('/(auth)/login');
        }
        return;
      }

      // Redirect non-admin users from admin routes
      if (requiredRole === 'admin' && user.role !== 'admin') {
        if (pathname !== '/(tabs)/') {
          router.replace('/(tabs)/');
        }
      }
    }
  }, [user, isLoading, requiredRole, router, pathname]);

  return { user, isLoading };
}
