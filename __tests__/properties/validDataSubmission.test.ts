/**
 * Property 1: Valid Data Submission Creates Records
 * Validates: Requirements 1.2, 1.5
 *
 * For any valid RegisterData, registerUser should resolve without throwing.
 */

import fc from 'fast-check';

jest.mock('../../lib/appwrite', () => ({
  account: {
    create: jest.fn(),
    createEmailPasswordSession: jest.fn(),
    get: jest.fn(),
    deleteSession: jest.fn(),
  },
  databases: {
    createDocument: jest.fn(),
    listDocuments: jest.fn(),
  },
  DATABASE_ID: 'test-db',
  USERS_COLLECTION_ID: 'test-users',
  Query: {
    equal: jest.fn((field: string, value: unknown) => `equal(${field},${value})`),
  },
}));

import { account, databases } from '../../lib/appwrite';
import { registerUser } from '../../lib/auth';

const mockAccount = account as jest.Mocked<typeof account>;
const mockDatabases = databases as jest.Mocked<typeof databases>;

// Arbitraries for valid RegisterData fields
const validNameArb = fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2);

// Bangladesh phone: 01[3-9]\d{8}
const validPhoneArb = fc
  .tuple(
    fc.constantFrom('3', '4', '5', '6', '7', '8', '9'),
    fc.stringMatching(/^\d{8}$/)
  )
  .map(([mid, tail]) => `01${mid}${tail}`);

// NID: 10, 13, or 17 digits
const validNidArb = fc.oneof(
  fc.stringMatching(/^\d{10}$/),
  fc.stringMatching(/^\d{13}$/),
  fc.stringMatching(/^\d{17}$/)
);

const validAddressArb = fc.string({ minLength: 10, maxLength: 200 }).filter(s => s.trim().length >= 10);

const validPasswordArb = fc.string({ minLength: 8, maxLength: 50 });

describe('Property 1: Valid Data Submission Creates Records', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * **Validates: Requirements 1.2, 1.5**
   * For any valid RegisterData, registerUser should resolve without throwing.
   */
  it('should resolve without throwing for any valid RegisterData', async () => {
    await fc.assert(
      fc.asyncProperty(
        validNameArb,
        validPhoneArb,
        validNidArb,
        validAddressArb,
        fc.emailAddress(),
        validPasswordArb,
        async (name, phone, nid, address, email, password) => {
          const userId = 'user-' + Math.random().toString(36).substr(2, 9);

          mockAccount.create.mockResolvedValue({
            $id: userId,
            email,
            name,
          } as never);

          mockAccount.createEmailPasswordSession.mockResolvedValue({
            $id: 'session-' + userId,
            userId,
          } as never);

          mockDatabases.createDocument.mockResolvedValue({
            $id: userId,
            name,
            email,
            phone,
            nid,
            address,
            role: 'citizen',
            $createdAt: new Date().toISOString(),
            $updatedAt: new Date().toISOString(),
          } as never);

          const registerData = {
            name,
            phone,
            nid,
            address,
            email,
            password,
            confirmPassword: password,
          };

          await expect(registerUser(registerData)).resolves.not.toThrow();
        }
      ),
      { numRuns: 50 }
    );
  });
});
