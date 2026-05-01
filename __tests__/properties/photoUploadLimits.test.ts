/**
 * Property 11: Photo Upload Limits
 * Validates: Requirements 9.4
 *
 * The problem report screen enforces a maximum of 3 photos.
 * Adding photos beyond the limit should be rejected, and removing
 * photos should always keep the count within bounds.
 */

import fc from 'fast-check';

// ---------------------------------------------------------------------------
// Pure photo list management logic (mirrors the screen's state logic)
// ---------------------------------------------------------------------------

const MAX_PHOTOS = 3;

function canAddPhoto(currentPhotos: string[]): boolean {
  return currentPhotos.length < MAX_PHOTOS;
}

function addPhoto(currentPhotos: string[], uri: string): string[] {
  if (!canAddPhoto(currentPhotos)) return currentPhotos;
  return [...currentPhotos, uri];
}

function removePhoto(currentPhotos: string[], index: number): string[] {
  return currentPhotos.filter((_, i) => i !== index);
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const photoUriArb = fc.string({ minLength: 5, maxLength: 100 }).map((s) => `file://${s}.jpg`);
const photoListArb = fc.array(photoUriArb, { minLength: 0, maxLength: MAX_PHOTOS });

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 11: Photo Upload Limits', () => {
  it('should never exceed MAX_PHOTOS after any sequence of add operations', () => {
    fc.assert(
      fc.property(
        fc.array(photoUriArb, { minLength: 0, maxLength: 10 }),
        (urisToAdd) => {
          let photos: string[] = [];
          for (const uri of urisToAdd) {
            photos = addPhoto(photos, uri);
          }
          expect(photos.length).toBeLessThanOrEqual(MAX_PHOTOS);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should allow adding when count is below MAX_PHOTOS', () => {
    fc.assert(
      fc.property(
        fc.array(photoUriArb, { minLength: 0, maxLength: MAX_PHOTOS - 1 }),
        photoUriArb,
        (existingPhotos, newUri) => {
          expect(canAddPhoto(existingPhotos)).toBe(true);
          const result = addPhoto(existingPhotos, newUri);
          expect(result.length).toBe(existingPhotos.length + 1);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject adding when count equals MAX_PHOTOS', () => {
    fc.assert(
      fc.property(
        fc.array(photoUriArb, { minLength: MAX_PHOTOS, maxLength: MAX_PHOTOS }),
        photoUriArb,
        (fullList, newUri) => {
          expect(canAddPhoto(fullList)).toBe(false);
          const result = addPhoto(fullList, newUri);
          expect(result.length).toBe(MAX_PHOTOS);
          expect(result).toEqual(fullList); // unchanged
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should decrease count by exactly 1 after removing a valid index', () => {
    fc.assert(
      fc.property(
        fc.array(photoUriArb, { minLength: 1, maxLength: MAX_PHOTOS }),
        (photos) => {
          const indexToRemove = photos.length - 1; // always valid
          const result = removePhoto(photos, indexToRemove);
          expect(result.length).toBe(photos.length - 1);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve all other photos when one is removed', () => {
    fc.assert(
      fc.property(
        fc.array(photoUriArb, { minLength: 1, maxLength: MAX_PHOTOS }),
        fc.integer({ min: 0, max: MAX_PHOTOS - 1 }),
        (photos, rawIndex) => {
          const index = rawIndex % photos.length;
          const result = removePhoto(photos, index);
          const remaining = photos.filter((_, i) => i !== index);
          expect(result).toEqual(remaining);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should result in empty list after removing all photos one by one', () => {
    fc.assert(
      fc.property(photoListArb, (initialPhotos) => {
        let photos = [...initialPhotos];
        while (photos.length > 0) {
          photos = removePhoto(photos, 0);
        }
        expect(photos).toEqual([]);
      }),
      { numRuns: 50 }
    );
  });
});
