/**
 * Property 5: Navigation Follows Authentication State
 * Validates: Requirements 1.9, 1.10, 1.12
 *
 * When user is null and isLoading is false, useProtectedRoute should call
 * router.replace with '/(auth)/login'.
 * When user has role 'citizen' and requiredRole is 'admin', should redirect to '/(tabs)/'.
 */

import fc from 'fast-check';
import React from 'react';

// Mock expo-router
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => ({ replace: mockReplace })),
  usePathname: jest.fn(() => '/'),
}));

// Mock AuthContext
const mockUseAuth = jest.fn();
jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

// Mock React.useEffect to run synchronously in tests
const originalUseEffect = React.useEffect;
beforeAll(() => {
  jest.spyOn(React, 'useEffect').mockImplementation((fn) => { fn(); });
});
afterAll(() => {
  (React.useEffect as jest.Mock).mockRestore?.();
  React.useEffect = originalUseEffect;
});

import { useProtectedRoute } from '../../hooks/useProtectedRoute';

function makeUser(role: 'citizen' | 'admin' = 'citizen') {
  return {
    $id: 'user-123',
    name: 'Test User',
    email: 'test@example.com',
    phone: '01712345678',
    nid: '1234567890',
    address: '123 Main Street, Dhaka',
    role,
    $createdAt: new Date().toISOString(),
    $updatedAt: new Date().toISOString(),
  };
}

describe('Property 5: Navigation Follows Authentication State', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * **Validates: Requirements 1.10, 1.12**
   * When user is null and isLoading is false, useProtectedRoute should call
   * router.replace with '/(auth)/login'.
   */
  it('should redirect to login when user is null and not loading', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(undefined, 'admin' as const),
        (requiredRole) => {
          mockReplace.mockClear();
          mockUseAuth.mockReturnValue({ user: null, isLoading: false });

          useProtectedRoute(requiredRole);

          expect(mockReplace).toHaveBeenCalledWith('/(auth)/login');
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * **Validates: Requirements 1.9, 1.12**
   * When user has role 'citizen' and requiredRole is 'admin',
   * should redirect to '/(tabs)/'.
   */
  it('should redirect citizen to tabs when admin role is required', () => {
    fc.assert(
      fc.property(
        fc.constant('admin' as const),
        (requiredRole) => {
          mockReplace.mockClear();
          mockUseAuth.mockReturnValue({ user: makeUser('citizen'), isLoading: false });

          useProtectedRoute(requiredRole);

          expect(mockReplace).toHaveBeenCalledWith('/(tabs)/');
        }
      ),
      { numRuns: 50 }
    );
  });
});
