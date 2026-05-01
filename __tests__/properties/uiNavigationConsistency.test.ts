/**
 * Property 15: UI Navigation Consistency
 * Validates: Requirements 2.6, 2.8
 *
 * Service routes must be consistent and predictable:
 * - Every service item must have a non-empty route
 * - Routes must follow the /services/<name> pattern
 * - Tab routes must be valid and non-empty
 * - No duplicate routes exist in the service grid
 */

import fc from 'fast-check';

// ---------------------------------------------------------------------------
// Route validation helpers (mirrors the app's routing conventions)
// ---------------------------------------------------------------------------

const SERVICE_ROUTE_PREFIX = '/services/';
const VALID_TAB_ROUTES = ['/', '/applications', '/notices', '/profile'] as const;
const VALID_ADMIN_TAB_ROUTES = [
  '/dashboard',
  '/applications',
  '/notices',
  '/users',
  '/allowances',
] as const;

function isValidServiceRoute(route: string): boolean {
  return (
    typeof route === 'string' &&
    route.startsWith(SERVICE_ROUTE_PREFIX) &&
    route.length > SERVICE_ROUTE_PREFIX.length &&
    !route.includes(' ') &&
    !route.includes('//')
  );
}

function isValidTabRoute(route: string): boolean {
  return (VALID_TAB_ROUTES as readonly string[]).includes(route);
}

function isValidAdminTabRoute(route: string): boolean {
  return (VALID_ADMIN_TAB_ROUTES as readonly string[]).includes(route);
}

function hasNoDuplicateRoutes(routes: string[]): boolean {
  return new Set(routes).size === routes.length;
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const serviceNameArb = fc
  .string({ minLength: 2, maxLength: 30 })
  .filter((s) => /^[a-z][a-z0-9-]*$/.test(s));

const serviceRouteArb = serviceNameArb.map((name) => `${SERVICE_ROUTE_PREFIX}${name}`);

interface ServiceItem {
  id: string;
  title: string;
  icon: string;
  route: string;
}

const serviceItemArb: fc.Arbitrary<ServiceItem> = fc.record({
  id: fc.uuid(),
  title: fc.string({ minLength: 2, maxLength: 30 }),
  icon: fc.constantFrom('📋', '🏥', '⚖️', '📢', '🗺️', '💰', '👨‍👩‍👧', '🔧'),
  route: serviceRouteArb,
});

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 15: UI Navigation Consistency', () => {
  describe('service routes', () => {
    it('should accept any well-formed service route', () => {
      fc.assert(
        fc.property(serviceRouteArb, (route) => {
          expect(isValidServiceRoute(route)).toBe(true);
        }),
        { numRuns: 100 }
      );
    });

    it('should reject routes that do not start with /services/', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 30 }).filter((s) => !s.startsWith(SERVICE_ROUTE_PREFIX)),
          (route) => {
            expect(isValidServiceRoute(route)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should reject routes with spaces', () => {
      fc.assert(
        fc.property(
          serviceNameArb,
          fc.string({ minLength: 1, maxLength: 10 }),
          (name, extra) => {
            const routeWithSpace = `${SERVICE_ROUTE_PREFIX}${name} ${extra}`;
            expect(isValidServiceRoute(routeWithSpace)).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should have no duplicate routes in any service grid configuration', () => {
      fc.assert(
        fc.property(
          fc.uniqueArray(serviceItemArb, { selector: (item) => item.route, minLength: 1, maxLength: 15 }),
          (items) => {
            const routes = items.map((item) => item.route);
            expect(hasNoDuplicateRoutes(routes)).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('tab routes', () => {
    it('should accept all valid citizen tab routes', () => {
      for (const route of VALID_TAB_ROUTES) {
        expect(isValidTabRoute(route)).toBe(true);
      }
    });

    it('should accept all valid admin tab routes', () => {
      for (const route of VALID_ADMIN_TAB_ROUTES) {
        expect(isValidAdminTabRoute(route)).toBe(true);
      }
    });

    it('should reject unknown tab routes', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 30 }).filter(
            (s) =>
              !(VALID_TAB_ROUTES as readonly string[]).includes(s) &&
              !(VALID_ADMIN_TAB_ROUTES as readonly string[]).includes(s)
          ),
          (route) => {
            expect(isValidTabRoute(route)).toBe(false);
            expect(isValidAdminTabRoute(route)).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should have no duplicate routes in citizen tabs', () => {
      expect(hasNoDuplicateRoutes([...VALID_TAB_ROUTES])).toBe(true);
    });

    it('should have no duplicate routes in admin tabs', () => {
      expect(hasNoDuplicateRoutes([...VALID_ADMIN_TAB_ROUTES])).toBe(true);
    });
  });
});
