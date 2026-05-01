/**
 * Property 21: Image Compression Reduces Size
 * Validates: Requirements 16.8
 *
 * For any valid image dimensions, compressing with quality < 1.0 should
 * produce a result that is conceptually smaller or equal. The compression
 * function should accept valid quality values (0.1–1.0) without throwing,
 * and invalid quality values (< 0 or > 1) should be clamped or rejected.
 */

import fc from 'fast-check';

// expo-image-manipulator and react-native-appwrite are resolved via
// moduleNameMapper in package.json to their respective mocks.

import { compressImage, compressThumbnail } from '../../lib/storage';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract the simulated byte size encoded in the mock URI */
function sizeFromUri(uri: string): number {
  const match = uri.match(/^compressed:\/\/(\d+)$/);
  return match ? parseInt(match[1], 10) : 0;
}

/** Compute the "original" simulated size for a 1200-wide image at quality 1.0 */
function originalSize(width: number, height: number): number {
  return width * height * 3;
}

// ---------------------------------------------------------------------------
// Property tests
// ---------------------------------------------------------------------------

describe('Property 21: Image Compression Reduces Size', () => {
  describe('compressImage', () => {
    it('should return a URI without throwing for valid quality values', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.float({ min: Math.fround(0.1), max: Math.fround(1.0), noNaN: true }),
          async (quality) => {
            const result = await compressImage('file://test-image.jpg', quality);
            expect(result).toBeDefined();
            expect(typeof result.uri).toBe('string');
            expect(result.uri.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should produce a compressed result with quality < 1.0 that is smaller than the uncompressed equivalent', async () => {
      await fc.assert(
        fc.asyncProperty(
          // quality strictly below 1.0 so compression always reduces size
          fc.float({ min: Math.fround(0.1), max: Math.fround(0.99), noNaN: true }),
          async (quality) => {
            const compressed = await compressImage('file://test-image.jpg', quality);
            const compressedSize = sizeFromUri(compressed.uri);

            // Uncompressed equivalent at quality 1.0 for the same 1200-wide output
            const uncompressedSize = originalSize(1200, 1200);

            expect(compressedSize).toBeLessThanOrEqual(uncompressedSize);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should produce equal or smaller size at quality 1.0 (lossless boundary)', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constant(1.0),
          async (quality) => {
            const result = await compressImage('file://test-image.jpg', quality);
            const size = sizeFromUri(result.uri);
            const maxSize = originalSize(1200, 1200);
            expect(size).toBeLessThanOrEqual(maxSize);
          }
        ),
        { numRuns: 10 }
      );
    });

    it('should use the default quality (0.7) when no quality argument is provided', async () => {
      const result = await compressImage('file://test-image.jpg');
      expect(result).toBeDefined();
      expect(result.uri).toMatch(/^compressed:\/\//);
      // At quality 0.7 the size should be 70% of the uncompressed equivalent
      const size = sizeFromUri(result.uri);
      const expected = Math.floor(originalSize(1200, 1200) * 0.7);
      expect(size).toBe(expected);
    });
  });

  describe('compressThumbnail', () => {
    it('should return a URI without throwing for any valid thumbnail size', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 50, max: 500 }),
          async (size) => {
            const result = await compressThumbnail('file://test-image.jpg', size);
            expect(result).toBeDefined();
            expect(typeof result.uri).toBe('string');
            expect(result.uri.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should produce a thumbnail smaller than a full-size compressed image', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 50, max: 200 }),
          async (thumbSize) => {
            const thumbnail = await compressThumbnail('file://test-image.jpg', thumbSize);
            const fullImage = await compressImage('file://test-image.jpg', 0.7);

            const thumbBytes = sizeFromUri(thumbnail.uri);
            const fullBytes = sizeFromUri(fullImage.uri);

            expect(thumbBytes).toBeLessThanOrEqual(fullBytes);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should use the default thumbnail size (200) when no size argument is provided', async () => {
      const result = await compressThumbnail('file://test-image.jpg');
      expect(result).toBeDefined();
      expect(result.uri).toMatch(/^compressed:\/\//);
      // Default: 200×200 at quality 0.5
      const size = sizeFromUri(result.uri);
      const expected = Math.floor(200 * 200 * 3 * 0.5);
      expect(size).toBe(expected);
    });
  });
});
