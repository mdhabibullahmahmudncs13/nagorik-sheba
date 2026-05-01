/**
 * Property 6: Role-Based Access Control Enforces Permissions
 * Validates: Requirements 1.11, 4.7, 4.9
 *
 * - Admin users can access admin routes; citizens cannot
 * - Citizens can only see their own applications
 * - Admins can see all applications
 * - Route protection logic is consistent for any user/role combination
 */

import fc from 'fast-check';

// ---------------------------------------------------------------------------
// Pure RBAC logic (mirrors useProtectedRoute and database filtering)
// ---------------------------------------------------------------------------

type Role = 'citizen' | 'admin';

interface User {
  $id: string;
  role: Role;
}

function canAccessAdminRoute(user: User | null): boolean {
  return user !== null && user.role === 'admin';
}

function canAccessCitizenRoute(user: User | null): boolean {
  return user !== null; // any authenticated user
}

function getRedirectTarget(user: User | null, requestedRoute: 'admin' | 'citizen' | 'auth'): string {
  if (!user) return '/(auth)/login';
  if (requestedRoute === 'admin' && user.role !== 'admin') return '/(tabs)/';
  return requestedRoute === 'auth' ? '/(tabs)/' : requestedRoute;
}

function canViewApplication(viewer: User, applicantId: string): boolean {
  return viewer.role === 'admin' || viewer.$id === applicantId;
}

function filterApplicationsForUser<T extends { applicant_id: string }>(
  applications: T[],
  viewer: User
): T[] {
  if (viewer.role === 'admin') return applications;
  return applications.filter(a => a.applicant_id === viewer.$id);
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const userArb = fc.record<User>({
  $id: fc.uuid(),
  role: fc.constantFrom('citizen', 'admin'),
});

const adminArb = userArb.filter(u => u.role === 'admin');
const citizenArb = userArb.filter(u => u.role === 'citizen');

const applicationArb = (applicantId?: string) => fc.record({
  $id: fc.uuid(),
  applicant_id: applicantId ? fc.constant(applicantId) : fc.uuid(),
  type: fc.constantFrom('character_certificate', 'attestation'),
  status: fc.constantFrom('Pending', 'Approved', 'Rejected'),
});

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 6: Role-Based Access Control', () => {
  describe('admin route access', () => {
    it('should allow admin users to access admin routes', () => {
      fc.assert(
        fc.property(adminArb, (admin) => {
          expect(canAccessAdminRoute(admin)).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it('should deny citizen users access to admin routes', () => {
      fc.assert(
        fc.property(citizenArb, (citizen) => {
          expect(canAccessAdminRoute(citizen)).toBe(false);
        }),
        { numRuns: 100 }
      );
    });

    it('should deny unauthenticated users access to admin routes', () => {
      expect(canAccessAdminRoute(null)).toBe(false);
    });

    it('should redirect citizens away from admin routes to citizen home', () => {
      fc.assert(
        fc.property(citizenArb, (citizen) => {
          const redirect = getRedirectTarget(citizen, 'admin');
          expect(redirect).toBe('/(tabs)/');
        }),
        { numRuns: 100 }
      );
    });

    it('should redirect unauthenticated users to login', () => {
      expect(getRedirectTarget(null, 'admin')).toBe('/(auth)/login');
      expect(getRedirectTarget(null, 'citizen')).toBe('/(auth)/login');
    });
  });

  describe('citizen route access', () => {
    it('should allow any authenticated user to access citizen routes', () => {
      fc.assert(
        fc.property(userArb, (user) => {
          expect(canAccessCitizenRoute(user)).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it('should deny unauthenticated users access to citizen routes', () => {
      expect(canAccessCitizenRoute(null)).toBe(false);
    });
  });

  describe('application data filtering', () => {
    it('should allow admins to view any application', () => {
      fc.assert(
        fc.property(adminArb, fc.uuid(), (admin, applicantId) => {
          expect(canViewApplication(admin, applicantId)).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it('should allow citizens to view only their own applications', () => {
      fc.assert(
        fc.property(citizenArb, (citizen) => {
          expect(canViewApplication(citizen, citizen.$id)).toBe(true);
          // Different user's application
          const otherId = citizen.$id + '_other';
          expect(canViewApplication(citizen, otherId)).toBe(false);
        }),
        { numRuns: 100 }
      );
    });

    it('should return all applications for admin', () => {
      fc.assert(
        fc.property(
          adminArb,
          fc.array(applicationArb(), { minLength: 0, maxLength: 20 }),
          (admin, apps) => {
            const filtered = filterApplicationsForUser(apps, admin);
            expect(filtered.length).toBe(apps.length);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should return only own applications for citizen', () => {
      fc.assert(
        fc.property(
          citizenArb,
          fc.integer({ min: 0, max: 5 }),
          fc.integer({ min: 0, max: 10 }),
          (citizen, ownCount, otherCount) => {
            const ownApps = Array.from({ length: ownCount }, (_, i) => ({
              $id: `own-${i}`,
              applicant_id: citizen.$id,
              type: 'attestation' as const,
              status: 'Pending' as const,
            }));
            const otherApps = Array.from({ length: otherCount }, (_, i) => ({
              $id: `other-${i}`,
              applicant_id: `other-user-${i}`,
              type: 'attestation' as const,
              status: 'Pending' as const,
            }));
            const allApps = [...ownApps, ...otherApps];
            const filtered = filterApplicationsForUser(allApps, citizen);
            expect(filtered.length).toBe(ownCount);
            expect(filtered.every(a => a.applicant_id === citizen.$id)).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
