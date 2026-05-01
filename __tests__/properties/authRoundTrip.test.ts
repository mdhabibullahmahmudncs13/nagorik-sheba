/**
 * Property 4: Authentication Round Trip Preserves Session
 * Validates: Requirements 1.5, 1.7, 1.8, 1.9
 *
 * For any valid email/password pair, after loginUser succeeds,
 * getCurrentUser should return a non-null user with matching $id.
 */

import fc from 'fast-check';

// Mock modules before importing auth functions
jest.mock('../../lib/appwrite', () => ({
  account: {
    createEmailPasswordSession: jest.fn(),
    get: jest.fn(),
    deleteSession: jest.fn(),
  },
  databases: {
    listDocuments: jest.fn(),
    createDocument: jest.fn(),
  },
  DATABASE_ID: 'test-db',
  USERS_COLLECTION_ID: 'test-users',
  Query: {
    equal: jest.fn((field: string, value: unknown) => `equal(${field},${value})`),
  },
}));

import { account, databases } from '../../lib/appwrite';
import { loginUser, getCurrentUser } from '../../lib/auth';

const mockAccount = account as jest.Mocked<typeof account>;
const mockDatabases = databases as jest.Mocked<typeof databases>;

function makeUserDoc(id: string) {
  return {
    $id: id,
    name: 'Test User',
    email: 'test@example.com',
    phone: '01712345678',
    nid: '1234567890',
    address: '123 Main Street, Dhaka',
    role: 'citizen',
    $createdAt: new Date().toISOString(),
    $updatedAt: new Date().toISOString(),
  };
}

describe('Property 4: Authentication Round Trip Preserves Session', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * **Validates: Requirements 1.5, 1.7, 1.8, 1.9**
   * For any valid email/password pair, after loginUser succeeds,
   * getCurrentUser should return a non-null user with matching $id.
   */
  it('should return a non-null user with matching $id after login', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8 }),
        async (email, password) => {
          const userId = 'user-' + Math.random().toString(36).substr(2, 9);
          const userDoc = makeUserDoc(userId);

          // Setup mocks for loginUser
          mockAccount.createEmailPasswordSession.mockResolvedValue({
            $id: 'session-' + userId,
            userId,
          } as never);

          mockAccount.get.mockResolvedValue({
            $id: userId,
            email,
            name: 'Test User',
          } as never);

          mockDatabases.listDocuments.mockResolvedValue({
            documents: [userDoc],
            total: 1,
          } as never);

          // Perform login
          const { user: loggedInUser } = await loginUser(email, password);

          // Now test getCurrentUser returns matching user
          const currentUser = await getCurrentUser();

          expect(currentUser).not.toBeNull();
          expect(currentUser!.$id).toBe(loggedInUser.$id);
          expect(currentUser!.$id).toBe(userId);
        }
      ),
      { numRuns: 50 }
    );
  });
});
