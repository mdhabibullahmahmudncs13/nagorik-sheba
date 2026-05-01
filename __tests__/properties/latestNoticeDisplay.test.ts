/**
 * Property 17: Latest Notice Display
 * Validates: Requirements 2.4
 *
 * getLatestNotice should return the most recently created published notice,
 * or null when no published notices exist.
 */

import fc from 'fast-check';

jest.mock('../../lib/appwrite', () => ({
  databases: {
    listDocuments: jest.fn(),
  },
  DATABASE_ID: 'test-db',
  NOTICES_COLLECTION_ID: 'test-notices',
  Query: {
    equal: jest.fn((f: string, v: unknown) => `equal(${f},${v})`),
    orderDesc: jest.fn((f: string) => `orderDesc(${f})`),
    limit: jest.fn((n: number) => `limit(${n})`),
    offset: jest.fn((n: number) => `offset(${n})`),
  },
}));

import { databases } from '../../lib/appwrite';
import { getLatestNotice } from '../../lib/database';

const mockDatabases = databases as jest.Mocked<typeof databases>;

function safeISO(d: Date) {
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

const noticeArb = fc.record({
  $id: fc.uuid(),
  title: fc.string({ minLength: 1, maxLength: 100 }),
  body: fc.string({ minLength: 1, maxLength: 500 }),
  category: fc.constantFrom('General', 'Urgent', 'Government', 'Event'),
  published: fc.constant(true),
  created_date: fc.date({ min: new Date('2020-01-01'), max: new Date() }).map((d) => safeISO(d)),
  author_id: fc.uuid(),
  author_name: fc.string({ minLength: 2, maxLength: 50 }),
  $createdAt: fc.date().map((d) => safeISO(d)),
  $updatedAt: fc.date().map((d) => safeISO(d)),
});

describe('Property 17: Latest Notice Display', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should return null when no published notices exist', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        mockDatabases.listDocuments.mockResolvedValue({
          documents: [],
          total: 0,
        } as never);

        const result = await getLatestNotice();
        expect(result).toBeNull();
      }),
      { numRuns: 10 }
    );
  });

  it('should return the single notice when exactly one exists', async () => {
    await fc.assert(
      fc.asyncProperty(noticeArb, async (notice) => {
        mockDatabases.listDocuments.mockResolvedValue({
          documents: [notice],
          total: 1,
        } as never);

        const result = await getLatestNotice();
        expect(result).not.toBeNull();
        expect(result!.$id).toBe(notice.$id);
        expect(result!.title).toBe(notice.title);
      }),
      { numRuns: 50 }
    );
  });

  it('should only query published notices', async () => {
    const { Query } = require('../../lib/appwrite');

    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        mockDatabases.listDocuments.mockResolvedValue({
          documents: [],
          total: 0,
        } as never);

        await getLatestNotice();

        expect(Query.equal).toHaveBeenCalledWith('published', true);
      }),
      { numRuns: 10 }
    );
  });

  it('should request only 1 result (the latest)', async () => {
    const { Query } = require('../../lib/appwrite');

    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        mockDatabases.listDocuments.mockResolvedValue({
          documents: [],
          total: 0,
        } as never);

        await getLatestNotice();

        expect(Query.limit).toHaveBeenCalledWith(1);
      }),
      { numRuns: 10 }
    );
  });
});
