/**
 * Property 2: Invalid Data Triggers Validation Errors
 * Validates: Requirements 1.3
 *
 * For any RegisterData with an invalid phone or short password,
 * registerSchema.safeParse should return success=false.
 */

import fc from 'fast-check';
import { registerSchema } from '../../lib/validations';

const BANGLADESH_PHONE_REGEX = /^01[3-9]\d{8}$/;

const VALID_BASE = {
  name: 'Test User',
  phone: '01712345678',
  nid: '1234567890',
  address: '123 Main Street, Dhaka',
  password: 'SecurePass123',
  confirmPassword: 'SecurePass123',
};

describe('Property 2: Invalid Data Triggers Validation Errors', () => {
  /**
   * **Validates: Requirements 1.3**
   * For any RegisterData with an invalid phone (not matching 01[3-9]\d{8}),
   * registerSchema.safeParse should return success=false.
   */
  it('should reject any phone that does not match Bangladesh phone format', () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => !BANGLADESH_PHONE_REGEX.test(s)),
        (invalidPhone) => {
          const result = registerSchema.safeParse({
            ...VALID_BASE,
            phone: invalidPhone,
          });

          expect(result.success).toBe(false);

          if (!result.success) {
            const phoneError = result.error.issues.find((issue) =>
              issue.path.includes('phone')
            );
            expect(phoneError).toBeDefined();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 1.3**
   * For any RegisterData with a password shorter than 8 characters,
   * registerSchema.safeParse should return success=false.
   */
  it('should reject any password shorter than 8 characters', () => {
    fc.assert(
      fc.property(
        fc.string({ maxLength: 7 }),
        (shortPassword) => {
          const result = registerSchema.safeParse({
            ...VALID_BASE,
            password: shortPassword,
            confirmPassword: shortPassword,
          });

          expect(result.success).toBe(false);

          if (!result.success) {
            const passwordError = result.error.issues.find((issue) =>
              issue.path.includes('password')
            );
            expect(passwordError).toBeDefined();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
