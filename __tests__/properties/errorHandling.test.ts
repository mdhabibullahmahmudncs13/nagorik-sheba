/**
 * Property 13: Error Handling Displays Messages
 * Validates: Requirements 1.6, 15.4, 15.5, 15.7
 *
 * handleApiError should:
 * - Always return an AppError (never throw)
 * - Produce a non-empty, human-readable message for any input
 * - Map known Appwrite error codes to friendly messages
 * - Preserve AppError instances without wrapping them
 */

import fc from 'fast-check';
import { handleApiError, AppError, getErrorMessage } from '../../lib/errors';

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const appwriteErrorArb = fc.record({
  message: fc.string({ minLength: 0, maxLength: 200 }),
  code: fc.oneof(fc.integer({ min: 400, max: 599 }), fc.constant(0)),
  type: fc.oneof(
    fc.constantFrom(
      'user_already_exists',
      'user_invalid_credentials',
      'user_not_found',
      'document_not_found',
      'document_already_exists',
      ''
    ),
    fc.string({ minLength: 0, maxLength: 30 })
  ),
});

const arbitraryErrorArb = fc.oneof(
  fc.string({ minLength: 0, maxLength: 100 }).map((msg) => new Error(msg)),
  appwriteErrorArb,
  fc.string({ minLength: 0, maxLength: 100 }),
  fc.constant(null),
  fc.constant(undefined),
  fc.integer(),
);

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 13: Error Handling Displays Messages', () => {
  it('should always return an AppError without throwing', () => {
    fc.assert(
      fc.property(arbitraryErrorArb, (error) => {
        let result: AppError | undefined;
        expect(() => {
          result = handleApiError(error);
        }).not.toThrow();
        expect(result).toBeInstanceOf(AppError);
      }),
      { numRuns: 100 }
    );
  });

  it('should always produce a non-empty message', () => {
    fc.assert(
      fc.property(arbitraryErrorArb, (error) => {
        const result = handleApiError(error);
        expect(result.message).toBeTruthy();
        expect(result.message.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve AppError instances without double-wrapping', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.string({ minLength: 1, maxLength: 20 }),
        fc.integer({ min: 400, max: 599 }),
        (message, code, statusCode) => {
          const original = new AppError(message, code, statusCode);
          const result = handleApiError(original);
          expect(result).toBe(original); // same reference
          expect(result.message).toBe(message);
          expect(result.code).toBe(code);
          expect(result.statusCode).toBe(statusCode);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should map known Appwrite error types to friendly messages', () => {
    const knownErrors = [
      { type: 'user_already_exists', expectedFragment: 'already exists' },
      { type: 'user_invalid_credentials', expectedFragment: 'Invalid' },
      { type: 'user_not_found', expectedFragment: 'not found' },
      { type: 'document_not_found', expectedFragment: 'not found' },
    ];

    for (const { type, expectedFragment } of knownErrors) {
      const result = handleApiError({ type, code: 0, message: 'raw error' });
      expect(result.message.toLowerCase()).toContain(expectedFragment.toLowerCase());
    }
  });

  it('should fall back to the error message for unknown error types', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 5, maxLength: 100 }),
        (message) => {
          const result = handleApiError({ type: 'unknown_type_xyz', code: 0, message });
          expect(result.message).toBe(message);
        }
      ),
      { numRuns: 50 }
    );
  });

  describe('getErrorMessage', () => {
    it('should extract message from any error-like value', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.string({ minLength: 1, maxLength: 100 }),
            fc.string({ minLength: 1, maxLength: 100 }).map((m) => new Error(m)),
            fc.string({ minLength: 1, maxLength: 100 }).map((m) => new AppError(m)),
          ),
          (error) => {
            const msg = getErrorMessage(error);
            expect(typeof msg).toBe('string');
            expect(msg.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should return fallback message for unknown types', () => {
      expect(getErrorMessage(null)).toBe('An unexpected error occurred');
      expect(getErrorMessage(undefined)).toBe('An unexpected error occurred');
      expect(getErrorMessage(42)).toBe('An unexpected error occurred');
    });
  });
});
