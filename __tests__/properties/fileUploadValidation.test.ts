/**
 * Property 10: File Upload Validation
 * Validates: Requirements 6.2, 6.5, 15.8
 *
 * validateFileSize and validateFileType should correctly accept/reject files.
 */

import fc from 'fast-check';
import { validateFileSize, validateFileType } from '../../lib/storage';

describe('Property 10: File Upload Validation', () => {
  describe('validateFileSize', () => {
    it('should reject files exceeding the max size', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 50 }), // maxSizeMB
          fc.integer({ min: 1, max: 100 }), // extraMB over limit
          (maxSizeMB, extraMB) => {
            const oversizedBytes = (maxSizeMB + extraMB) * 1024 * 1024;
            const result = validateFileSize(oversizedBytes, maxSizeMB);
            expect(result.valid).toBe(false);
            expect(result.error).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept files within the max size', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 50 }), // maxSizeMB
          fc.float({ min: Math.fround(0), max: Math.fround(0.99) }), // fraction of max
          (maxSizeMB, fraction) => {
            const validBytes = Math.floor(maxSizeMB * fraction * 1024 * 1024);
            const result = validateFileSize(validBytes, maxSizeMB);
            expect(result.valid).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should accept files exactly at the limit', () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 50 }), (maxSizeMB) => {
          const exactBytes = maxSizeMB * 1024 * 1024;
          const result = validateFileSize(exactBytes, maxSizeMB);
          expect(result.valid).toBe(true);
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('validateFileType', () => {
    it('should accept files matching allowed types', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('image/jpeg', 'image/png', 'image/webp'),
          (mimeType) => {
            const result = validateFileType(mimeType, ['image/*']);
            expect(result.valid).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should accept exact MIME type matches', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('application/pdf', 'image/jpeg', 'video/mp4'),
          (mimeType) => {
            const result = validateFileType(mimeType, [mimeType]);
            expect(result.valid).toBe(true);
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should reject files not in allowed types', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('application/exe', 'text/html', 'application/zip'),
          (mimeType) => {
            const result = validateFileType(mimeType, ['image/*', 'application/pdf']);
            expect(result.valid).toBe(false);
            expect(result.error).toBeDefined();
          }
        ),
        { numRuns: 30 }
      );
    });
  });
});
