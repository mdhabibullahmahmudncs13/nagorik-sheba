/**
 * Property 16: Personalization Displays User Data
 * Validates: Requirements 2.2
 *
 * - Welcome message always contains the user's name
 * - Pre-filled form fields always match the authenticated user's data
 * - User-specific lists only contain the current user's records
 */

import fc from 'fast-check';

// ---------------------------------------------------------------------------
// Pure personalization helpers
// ---------------------------------------------------------------------------

interface User {
  $id: string;
  name: string;
  phone: string;
  nid: string;
  address: string;
  email?: string;
}

function buildWelcomeMessage(user: User): string {
  return `Welcome, ${user.name}!`;
}

function prefilledFormData(user: User) {
  return {
    applicant_name: user.name,
    phone: user.phone,
    nid: user.nid,
    address: user.address,
  };
}

function isUserRecord<T extends { user_id?: string; applicant_id?: string; reporter_id?: string; patient_id?: string }>(
  record: T,
  userId: string
): boolean {
  return (
    record.user_id === userId ||
    record.applicant_id === userId ||
    record.reporter_id === userId ||
    record.patient_id === userId
  );
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const userArb = fc.record<User>({
  $id: fc.uuid(),
  name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length > 0),
  phone: fc.stringMatching(/^01[3-9]\d{8}$/),
  nid: fc.stringMatching(/^\d{10}$/),
  address: fc.string({ minLength: 5, maxLength: 100 }),
  email: fc.option(fc.emailAddress(), { nil: undefined }),
});

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 16: Personalization Displays User Data', () => {
  it('should include the user name in the welcome message', () => {
    fc.assert(
      fc.property(userArb, (user) => {
        const msg = buildWelcomeMessage(user);
        expect(msg).toContain(user.name);
      }),
      { numRuns: 100 }
    );
  });

  it('should pre-fill form fields with the authenticated user data', () => {
    fc.assert(
      fc.property(userArb, (user) => {
        const form = prefilledFormData(user);
        expect(form.applicant_name).toBe(user.name);
        expect(form.phone).toBe(user.phone);
        expect(form.nid).toBe(user.nid);
        expect(form.address).toBe(user.address);
      }),
      { numRuns: 100 }
    );
  });

  it('should only show records belonging to the current user', () => {
    fc.assert(
      fc.property(
        userArb,
        fc.integer({ min: 0, max: 5 }),
        fc.integer({ min: 0, max: 10 }),
        (user, ownCount, otherCount) => {
          const ownRecords = Array.from({ length: ownCount }, (_, i) => ({
            $id: `own-${i}`,
            applicant_id: user.$id,
          }));
          const otherRecords = Array.from({ length: otherCount }, (_, i) => ({
            $id: `other-${i}`,
            applicant_id: `other-${i}`,
          }));
          const allRecords = [...ownRecords, ...otherRecords];
          const userRecords = allRecords.filter(r => isUserRecord(r, user.$id));

          expect(userRecords.length).toBe(ownCount);
          expect(userRecords.every(r => r.applicant_id === user.$id)).toBe(true);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should produce a unique welcome message for each user', () => {
    fc.assert(
      fc.property(
        userArb,
        userArb.filter(u2 => true), // any second user
        (user1, user2) => {
          if (user1.name === user2.name) return; // skip if same name
          const msg1 = buildWelcomeMessage(user1);
          const msg2 = buildWelcomeMessage(user2);
          expect(msg1).not.toBe(msg2);
        }
      ),
      { numRuns: 50 }
    );
  });
});
