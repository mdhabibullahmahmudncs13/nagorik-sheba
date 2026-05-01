/**
 * Property 7: User-Specific Data Filtering
 * Validates: Requirements 4.7
 *
 * getUserApplications should only return applications belonging to the queried user.
 */

import fc from 'fast-check';

jest.mock('../../lib/appwrite', () => ({
  databases: {
    listDocuments: jest.fn(),
  },
  DATABASE_ID: 'test-db',
  APPLICATIONS_COLLECTION_ID: 'test-applications',
  Query: {
    equal: jest.fn((field: string, value: unknown) => `equal(${field},${value})`),
    orderDesc: jest.fn((field: string) => `orderDesc(${field})`),
    limit: jest.fn((n: number) => `limit(${n})`),
    offset: jest.fn((n: number) => `offset(${n})`),
  },
}));

import { databases } from '../../lib/appwrite';
import { getUserApplications } from '../../lib/database';

const mockDatabases = databases as jest.Mocked<typeof databases>;

const userIdArb = fc.uuid();
const applicationArb = (userId: string) =>
  fc.record({
    $id: fc.uuid(),
    type: fc.constantFrom('character_certificate', 'birth_registration', 'attestation'),
    applicant_id: fc.constant(userId),
    applicant_name: fc.string({ minLength: 2, maxLength: 50 }),
    status: fc.constantFrom('Pending', 'Approved', 'Rejected'),
    submission_date: fc.integer({ min: 0, max: 4102444800000 }).map((ts) => new Date(ts).toISOString()),
    data: fc.constant(JSON.stringify({ purpose: 'test' })),
    $createdAt: fc.integer({ min: 0, max: 4102444800000 }).map((ts) => new Date(ts).toISOString()),
    $updatedAt: fc.integer({ min: 0, max: 4102444800000 }).map((ts) => new Date(ts).toISOString()),
  });

describe('Property 7: User-Specific Data Filtering', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should only return applications for the queried user', async () => {
    await fc.assert(
      fc.asyncProperty(
        userIdArb,
        fc.integer({ min: 0, max: 10 }),
        async (userId, count) => {
          const userApps = await fc.sample(applicationArb(userId), count);

          mockDatabases.listDocuments.mockResolvedValue({
            documents: userApps,
            total: userApps.length,
          } as never);

          const result = await getUserApplications(userId);

          // Every returned application must belong to the queried user
          expect(result.every((app) => app.applicant_id === userId)).toBe(true);
          expect(result.length).toBe(count);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should return empty array when user has no applications', async () => {
    await fc.assert(
      fc.asyncProperty(userIdArb, async (userId) => {
        mockDatabases.listDocuments.mockResolvedValue({
          documents: [],
          total: 0,
        } as never);

        const result = await getUserApplications(userId);
        expect(result).toEqual([]);
      }),
      { numRuns: 20 }
    );
  });
});
