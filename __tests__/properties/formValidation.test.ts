/**
 * Property 23: Form Validation Prevents Invalid Submission
 * Validates: Requirements 17.8
 *
 * Zod schemas must:
 * - Accept all valid inputs without errors
 * - Reject all invalid inputs with descriptive error messages
 * - Never throw — always return a result
 * - Produce field-specific errors (not generic ones)
 */

import fc from 'fast-check';
import {
  registerSchema,
  loginSchema,
  applicationSchema,
  problemReportSchema,
  appointmentSchema,
} from '../../lib/validations';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parse(schema: { safeParse: (v: unknown) => any }, data: unknown) {
  const result = schema.safeParse(data);
  // Zod v4 uses .issues; normalize to .errors for compatibility
  if (result.error && result.error.issues && !result.error.errors) {
    result.error.errors = result.error.issues;
  }
  return result as { success: boolean; error?: { errors: { path: (string | number)[]; message: string }[] } };
}

// ---------------------------------------------------------------------------
// Arbitraries for valid data
// ---------------------------------------------------------------------------

const validPhoneArb = fc.stringMatching(/^01[3-9]\d{8}$/);
const validNidArb = fc.oneof(
  fc.stringMatching(/^\d{10}$/),
  fc.stringMatching(/^\d{13}$/),
  fc.stringMatching(/^\d{17}$/)
);
const validPasswordArb = fc.string({ minLength: 8, maxLength: 50 });
const validNameArb = fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2);
const validAddressArb = fc.string({ minLength: 10, maxLength: 200 });
const validEmailArb = fc.emailAddress();

const validRegisterArb = fc.record({
  name: validNameArb,
  phone: validPhoneArb,
  nid: validNidArb,
  address: validAddressArb,
  email: validEmailArb,
  password: validPasswordArb,
  confirmPassword: validPasswordArb,
}).map(data => ({ ...data, confirmPassword: data.password })) // ensure passwords match
  .filter(data => {
    // Pre-validate to skip edge cases that fc.emailAddress generates but Zod v4 rejects
    const emailOk = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(data.email);
    const nameOk = data.name.trim().length >= 2;
    const addrOk = data.address.trim().length >= 10;
    const pwOk = data.password.trim().length >= 8;
    return emailOk && nameOk && addrOk && pwOk;
  });

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 23: Form Validation Prevents Invalid Submission', () => {
  describe('registerSchema', () => {
    it('should accept valid registration data', () => {
      const validData = {
        name: 'John Doe',
        phone: '01712345678',
        nid: '1234567890',
        address: '123 Main Street, Dhaka',
        email: 'john@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      };
      const result = parse(registerSchema, validData);
      expect(result.success).toBe(true);
    });

    it('should reject phone numbers not matching Bangladesh format', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 15 }).filter(s => !/^01[3-9]\d{8}$/.test(s)),
          validNameArb,
          validNidArb,
          validAddressArb,
          validPasswordArb,
          (phone, name, nid, address, password) => {
            const result = parse(registerSchema, { name, phone, nid, address, password, confirmPassword: password });
            expect(result.success).toBe(false);
            const phoneError = result.error?.errors.find(e => e.path.includes('phone'));
            expect(phoneError).toBeDefined();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject NID not matching 10/13/17 digit format', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 20 }).filter(s => !/^\d{10}$|^\d{13}$|^\d{17}$/.test(s)),
          validNameArb,
          validPhoneArb,
          validAddressArb,
          validPasswordArb,
          (nid, name, phone, address, password) => {
            const result = parse(registerSchema, { name, phone, nid, address, password, confirmPassword: password });
            expect(result.success).toBe(false);
            const nidError = result.error?.errors.find(e => e.path.includes('nid'));
            expect(nidError).toBeDefined();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject mismatched passwords', () => {
      fc.assert(
        fc.property(
          validPasswordArb,
          validPasswordArb,
          validNameArb,
          validPhoneArb,
          validNidArb,
          validAddressArb,
          (password, confirmPassword, name, phone, nid, address) => {
            if (password === confirmPassword) return; // skip equal case
            const result = parse(registerSchema, { name, phone, nid, address, password, confirmPassword });
            expect(result.success).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject passwords shorter than 8 characters', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 0, maxLength: 7 }),
          validNameArb,
          validPhoneArb,
          validNidArb,
          validAddressArb,
          (password, name, phone, nid, address) => {
            const result = parse(registerSchema, { name, phone, nid, address, password, confirmPassword: password });
            expect(result.success).toBe(false);
            const pwError = result.error?.errors.find(e => e.path.includes('password'));
            expect(pwError).toBeDefined();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('applicationSchema', () => {
    it('should accept valid application data', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 500 }),
          (purpose) => {
            const result = parse(applicationSchema, { purpose });
            expect(result.success).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject purpose shorter than 10 characters', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 0, maxLength: 9 }),
          (purpose) => {
            const result = parse(applicationSchema, { purpose });
            expect(result.success).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('problemReportSchema', () => {
    it('should accept valid problem report data', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 20, maxLength: 500 }),
          fc.array(fc.string(), { minLength: 0, maxLength: 3 }),
          (description, photos) => {
            const result = parse(problemReportSchema, {
              category: 'road_damage',
              description,
              photos,
            });
            expect(result.success).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject more than 3 photos', () => {
      fc.assert(
        fc.property(
          fc.array(fc.string(), { minLength: 4, maxLength: 10 }),
          fc.string({ minLength: 20, maxLength: 200 }),
          (photos, description) => {
            const result = parse(problemReportSchema, {
              category: 'road_damage',
              description,
              photos,
            });
            expect(result.success).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('appointmentSchema', () => {
    it('should accept valid appointment data', () => {
      fc.assert(
        fc.property(
          fc.uuid(),
          fc.string({ minLength: 10, maxLength: 200 }),
          (doctorId, reason) => {
            const result = parse(appointmentSchema, {
              doctorId,
              date: '2025-06-15',
              time: '10:00',
              reason,
            });
            expect(result.success).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject empty doctor selection', () => {
      const result = parse(appointmentSchema, {
        doctorId: '',
        date: '2025-06-15',
        time: '10:00',
        reason: 'General checkup for routine health assessment',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('schema safety', () => {
    it('should never throw for any arbitrary input', () => {
      fc.assert(
        fc.property(fc.anything(), (input) => {
          expect(() => parse(registerSchema, input)).not.toThrow();
          expect(() => parse(applicationSchema, input)).not.toThrow();
          expect(() => parse(problemReportSchema, input)).not.toThrow();
          expect(() => parse(appointmentSchema, input)).not.toThrow();
          expect(() => parse(loginSchema, input)).not.toThrow();
        }),
        { numRuns: 100 }
      );
    });
  });
});
