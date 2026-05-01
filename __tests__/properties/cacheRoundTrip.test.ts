/**
 * Property 19: Cache Round Trip Preserves Data
 * Validates: Requirements 16.3
 *
 * Data stored via setCachedData should be retrievable via getCachedData
 * and match the original value exactly.
 */

import fc from 'fast-check';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => {
  const store: Record<string, string> = {};
  return {
    getItem: jest.fn(async (key: string) => store[key] ?? null),
    setItem: jest.fn(async (key: string, value: string) => { store[key] = value; }),
    removeItem: jest.fn(async (key: string) => { delete store[key]; }),
    getAllKeys: jest.fn(async () => Object.keys(store)),
    multiRemove: jest.fn(async (keys: string[]) => { keys.forEach(k => delete store[k]); }),
  };
});

import { getCachedData, setCachedData, clearCache } from '../../lib/cache';

describe('Property 19: Cache Round Trip Preserves Data', () => {
  beforeEach(async () => {
    await clearCache();
    jest.clearAllMocks();
  });

  it('should retrieve the same data that was stored', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.jsonValue(),
        async (key, value) => {
          await setCachedData(key, value);
          const retrieved = await getCachedData(key);
          expect(retrieved).toEqual(value);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should return null for keys that were never set', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 50 }),
        async (key) => {
          const result = await getCachedData(`nonexistent_${key}`);
          expect(result).toBeNull();
        }
      ),
      { numRuns: 30 }
    );
  });

  it('should return null for expired cache entries', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 30 }),
        fc.string({ minLength: 1, maxLength: 100 }),
        async (key, value) => {
          // Store with 1ms TTL (already expired)
          await setCachedData(key, value, 1);
          // Wait for expiry
          await new Promise((r) => setTimeout(r, 5));
          const result = await getCachedData(key);
          expect(result).toBeNull();
        }
      ),
      { numRuns: 20 }
    );
  });

  it('should preserve complex object structures', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 30 }),
        fc.record({
          id: fc.uuid(),
          name: fc.string(),
          count: fc.integer(),
          active: fc.boolean(),
          tags: fc.array(fc.string()),
        }),
        async (key, obj) => {
          await setCachedData(key, obj);
          const retrieved = await getCachedData<typeof obj>(key);
          expect(retrieved).toEqual(obj);
        }
      ),
      { numRuns: 30 }
    );
  });
});
