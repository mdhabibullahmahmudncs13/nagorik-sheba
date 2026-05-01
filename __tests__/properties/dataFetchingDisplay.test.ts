/**
 * Property 18: Data Fetching and Display
 * Validates: Requirements 2.3
 *
 * When notices are fetched and stored in AppContext:
 * - Only published notices should be surfaced to citizens
 * - The notices list should be ordered by created_date descending
 * - The latestNotice should always be the most recently created published notice
 * - An empty fetch result should produce an empty list and null latestNotice
 */

import fc from 'fast-check';

// ---------------------------------------------------------------------------
// Types (mirrors lib/types.ts)
// ---------------------------------------------------------------------------

interface Notice {
  $id: string;
  title: string;
  body: string;
  category: 'General' | 'Urgent' | 'Government' | 'Event';
  published: boolean;
  created_date: string;
  author_id: string;
  author_name: string;
}

// ---------------------------------------------------------------------------
// Pure state-management helpers (mirrors AppContext reducer logic)
// ---------------------------------------------------------------------------

function filterPublished(notices: Notice[]): Notice[] {
  return notices.filter((n) => n.published);
}

function sortByDateDesc(notices: Notice[]): Notice[] {
  return [...notices].sort(
    (a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime()
  );
}

function getLatestNotice(notices: Notice[]): Notice | null {
  const published = sortByDateDesc(filterPublished(notices));
  return published.length > 0 ? published[0] : null;
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const noticeArb = fc.record<Notice>({
  $id: fc.uuid(),
  title: fc.string({ minLength: 1, maxLength: 100 }),
  body: fc.string({ minLength: 1, maxLength: 500 }),
  category: fc.constantFrom('General', 'Urgent', 'Government', 'Event'),
  published: fc.boolean(),
  created_date: fc
    .integer({ min: 0, max: 4102444800000 })
    .map((ts) => new Date(ts).toISOString()),
  author_id: fc.uuid(),
  author_name: fc.string({ minLength: 2, maxLength: 50 }),
});

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 18: Data Fetching and Display', () => {
  it('should only surface published notices', () => {
    fc.assert(
      fc.property(fc.array(noticeArb, { minLength: 0, maxLength: 20 }), (notices) => {
        const result = filterPublished(notices);
        expect(result.every((n) => n.published)).toBe(true);
        expect(result.length).toBe(notices.filter((n) => n.published).length);
      }),
      { numRuns: 100 }
    );
  });

  it('should order notices by created_date descending', () => {
    fc.assert(
      fc.property(fc.array(noticeArb, { minLength: 2, maxLength: 20 }), (notices) => {
        const sorted = sortByDateDesc(notices);
        for (let i = 0; i < sorted.length - 1; i++) {
          const a = new Date(sorted[i].created_date).getTime();
          const b = new Date(sorted[i + 1].created_date).getTime();
          expect(a).toBeGreaterThanOrEqual(b);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should return null latestNotice when no published notices exist', () => {
    fc.assert(
      fc.property(
        fc.array(noticeArb.filter((n) => !n.published), { minLength: 0, maxLength: 10 }),
        (unpublishedNotices) => {
          expect(getLatestNotice(unpublishedNotices)).toBeNull();
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should return the most recently created published notice as latestNotice', () => {
    fc.assert(
      fc.property(
        fc.array(noticeArb.filter((n) => n.published), { minLength: 1, maxLength: 20 }),
        (publishedNotices) => {
          const latest = getLatestNotice(publishedNotices);
          expect(latest).not.toBeNull();

          // Verify no other published notice has a later date
          const latestTime = new Date(latest!.created_date).getTime();
          for (const n of publishedNotices) {
            expect(new Date(n.created_date).getTime()).toBeLessThanOrEqual(latestTime);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return empty list and null latestNotice for empty input', () => {
    expect(filterPublished([])).toEqual([]);
    expect(getLatestNotice([])).toBeNull();
  });

  it('should not mutate the original notices array when sorting', () => {
    fc.assert(
      fc.property(fc.array(noticeArb, { minLength: 1, maxLength: 10 }), (notices) => {
        const original = notices.map((n) => n.$id);
        sortByDateDesc(notices);
        const after = notices.map((n) => n.$id);
        expect(after).toEqual(original);
      }),
      { numRuns: 50 }
    );
  });
});
