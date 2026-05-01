/**
 * Property 9: Admin Actions Update Records
 * Validates: Requirements 4.10
 *
 * When an admin updates an application status:
 * - The admin_id must be recorded
 * - The processed_date must be set to a valid ISO timestamp
 * - The status must match the requested status
 * - The admin_comment must be preserved
 */

import fc from 'fast-check';

jest.mock('../../lib/appwrite', () => ({
  databases: { updateDocument: jest.fn() },
  DATABASE_ID: 'test-db',
  APPLICATIONS_COLLECTION_ID: 'test-applications',
  NOTICES_COLLECTION_ID: 'test-notices',
  ALLOWANCES_COLLECTION_ID: 'test-allowances',
  PROBLEMS_COLLECTION_ID: 'test-problems',
  APPOINTMENTS_COLLECTION_ID: 'test-appointments',
  HEIRS_COLLECTION_ID: 'test-heirs',
  DOCTORS_COLLECTION_ID: 'test-doctors',
  USERS_COLLECTION_ID: 'test-users',
  Query: {
    equal: jest.fn((f: string, v: unknown) => `equal(${f},${v})`),
    orderDesc: jest.fn((f: string) => `orderDesc(${f})`),
    orderAsc: jest.fn((f: string) => `orderAsc(${f})`),
    limit: jest.fn((n: number) => `limit(${n})`),
    offset: jest.fn((n: number) => `offset(${n})`),
    search: jest.fn((f: string, v: string) => `search(${f},${v})`),
    greaterThanEqual: jest.fn((f: string, v: unknown) => `gte(${f},${v})`),
  },
}));

import { databases } from '../../lib/appwrite';
import { updateApplicationStatus } from '../../lib/database';

const mockDatabases = databases as jest.Mocked<typeof databases>;

const statusArb = fc.constantFrom('Pending', 'Approved', 'Rejected', 'Ready_to_Collect' as const);
const adminIdArb = fc.uuid();
const appIdArb = fc.uuid();
const commentArb = fc.option(fc.string({ minLength: 0, maxLength: 200 }), { nil: undefined });

describe('Property 9: Admin Actions Update Records', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should include admin_id in every status update', async () => {
    await fc.assert(
      fc.asyncProperty(appIdArb, statusArb, adminIdArb, commentArb, async (appId, status, adminId, comment) => {
        mockDatabases.updateDocument.mockClear();
        mockDatabases.updateDocument.mockResolvedValue({
          $id: appId, status, admin_id: adminId, admin_comment: comment ?? '', processed_date: new Date().toISOString(), data: '{}',
        } as never);

        await updateApplicationStatus(appId, status as any, adminId, comment);

        const callArgs = mockDatabases.updateDocument.mock.calls[0];
        const updateData = callArgs[3] as Record<string, unknown>;
        expect(updateData.admin_id).toBe(adminId);
      }),
      { numRuns: 50 }
    );
  });

  it('should set processed_date to a valid ISO timestamp on every update', async () => {
    await fc.assert(
      fc.asyncProperty(appIdArb, statusArb, adminIdArb, async (appId, status, adminId) => {
        mockDatabases.updateDocument.mockClear();
        const before = Date.now();

        mockDatabases.updateDocument.mockResolvedValue({
          $id: appId, status, admin_id: adminId, admin_comment: '', processed_date: new Date().toISOString(), data: '{}',
        } as never);

        await updateApplicationStatus(appId, status as any, adminId);

        const after = Date.now();
        const callArgs = mockDatabases.updateDocument.mock.calls[0];
        const updateData = callArgs[3] as Record<string, unknown>;
        const processedDate = new Date(updateData.processed_date as string).getTime();

        expect(processedDate).toBeGreaterThanOrEqual(before);
        expect(processedDate).toBeLessThanOrEqual(after + 100);
      }),
      { numRuns: 50 }
    );
  });

  it('should set the exact requested status', async () => {
    await fc.assert(
      fc.asyncProperty(appIdArb, statusArb, adminIdArb, async (appId, status, adminId) => {
        mockDatabases.updateDocument.mockClear();
        mockDatabases.updateDocument.mockResolvedValue({
          $id: appId, status, admin_id: adminId, admin_comment: '', processed_date: new Date().toISOString(), data: '{}',
        } as never);

        await updateApplicationStatus(appId, status as any, adminId);

        const callArgs = mockDatabases.updateDocument.mock.calls[0];
        const updateData = callArgs[3] as Record<string, unknown>;
        expect(updateData.status).toBe(status);
      }),
      { numRuns: 50 }
    );
  });

  it('should preserve the admin comment in the update', async () => {
    await fc.assert(
      fc.asyncProperty(appIdArb, statusArb, adminIdArb, fc.string({ minLength: 1, maxLength: 200 }), async (appId, status, adminId, comment) => {
        mockDatabases.updateDocument.mockClear();
        mockDatabases.updateDocument.mockResolvedValue({
          $id: appId, status, admin_id: adminId, admin_comment: comment, processed_date: new Date().toISOString(), data: '{}',
        } as never);

        await updateApplicationStatus(appId, status as any, adminId, comment);

        const callArgs = mockDatabases.updateDocument.mock.calls[0];
        const updateData = callArgs[3] as Record<string, unknown>;
        expect(updateData.admin_comment).toBe(comment);
      }),
      { numRuns: 50 }
    );
  });
});
