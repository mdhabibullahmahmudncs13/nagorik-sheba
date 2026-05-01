/**
 * Property 20: Pagination Limits Query Results
 * Validates: Requirements 16.6
 *
 * getUserApplications with limit/offset should respect pagination parameters.
 */

import fc from 'fast-check';

jest.mock('../../lib/appwrite', () => ({
  databases: {
    listDocuments: jest.fn(),
  },
  DATABASE_ID: 'test-db',
  APPLICATIONS_COLLECTION_ID: 'test-applications',
  Query: {
    equal: jest.fn((f: string, v: unknown) => `equal(${f},${v})`),
    orderDesc: jest.fn((f: string) => `orderDesc(${f})`),
    limit: jest.fn((n: number) => `limit(${n})`),
    offset: jest.fn((n: number) => `offset(${n})`),
  },
}));

import { databases, Query } from '../../lib/appwrite';
import { getUserApplications, getPublishedNotices } from '../../lib/database';

const mockDatabases = databases as jest.Mocked<typeof databases>;

const makeDoc = (userId: string) => ({
  $id: Math.random().toString(36).slice(2),
  type: 'character_certificate',
  applicant_id: userId,
  applicant_name: 'Test',
  status: 'Pending',
  submission_date: new Date().toISOString(),
  data: JSON.stringify({}),
  $createdAt: new Date().toISOString(),
  $updatedAt: new Date().toISOString(),
});

describe('Property 20: Pagination Limits Query Results', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should never return more items than the requested limit', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        fc.integer({ min: 1, max: 50 }),
        fc.integer({ min: 0, max: 100 }),
        async (userId, limit, totalAvailable) => {
          const docs = Array.from({ length: Math.min(limit, totalAvailable) }, () => makeDoc(userId));

          mockDatabases.listDocuments.mockResolvedValue({
            documents: docs,
            total: totalAvailable,
          } as never);

          const result = await getUserApplications(userId, limit, 0);
          expect(result.length).toBeLessThanOrEqual(limit);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should pass limit and offset to the query', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 0, max: 500 }),
        async (userId, limit, offset) => {
          mockDatabases.listDocuments.mockResolvedValue({
            documents: [],
            total: 0,
          } as never);

          await getUserApplications(userId, limit, offset);

          expect(Query.limit).toHaveBeenCalledWith(limit);
          expect(Query.offset).toHaveBeenCalledWith(offset);
        }
      ),
      { numRuns: 30 }
    );
  });

  it('should return empty array when offset exceeds total', async () => {
    await fc.assert(
      fc.asyncProperty(fc.uuid(), async (userId) => {
        mockDatabases.listDocuments.mockResolvedValue({
          documents: [],
          total: 0,
        } as never);

        const result = await getUserApplications(userId, 20, 9999);
        expect(result).toEqual([]);
      }),
      { numRuns: 20 }
    );
  });
});
