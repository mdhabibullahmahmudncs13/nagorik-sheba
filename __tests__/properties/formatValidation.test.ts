/**
 * Property 3: Format Validation Rejects Invalid Inputs
 * Validates: Requirements 15.2, 15.3
 *
 * For any input field with format requirements (NID, phone number),
 * when a user enters data that doesn't match the expected format,
 * the system should return a validation error.
 */

import fc from 'fast-check';
import { registerSchema } from '../../lib/validations';

const VALID_BASE = {
  name: 'Test User',
  phone: '01712345678',
  nid: '1234567890',
  address: '123 Main Street, Dhaka',
  password: 'SecurePass123',
  confirmPassword: 'SecurePass123',
};

const BANGLADESH_PHONE_REGEX = /^01[3-9]\d{8}$/;
const NID_REGEX = /^\d{10}$|^\d{13}$|^\d{17}$/;

describe('Property 3: Format Validation Rejects Invalid Inputs', () => {
  /**
   * **Validates: Requirements 15.2**
   * For any string that does NOT match Bangladesh phone format (01[3-9]\d{8}),
   * registerSchema.safeParse should return success=false for the phone field.
   */
  it('should reject any string that does not match Bangladesh phone format', () => {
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
            const phoneError = result.error.issues.find(
              (issue) => issue.path.includes('phone')
            );
            expect(phoneError).toBeDefined();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * **Validates: Requirements 15.3**
   * For any string that does NOT match NID format (10, 13, or 17 digits),
   * registerSchema.safeParse should return success=false for the nid field.
   */
  it('should reject any string that does not match NID format (10, 13, or 17 digits)', () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => !NID_REGEX.test(s)),
        (invalidNid) => {
          const result = registerSchema.safeParse({
            ...VALID_BASE,
            nid: invalidNid,
          });

          expect(result.success).toBe(false);

          if (!result.success) {
            const nidError = result.error.issues.find(
              (issue) => issue.path.includes('nid')
            );
            expect(nidError).toBeDefined();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
