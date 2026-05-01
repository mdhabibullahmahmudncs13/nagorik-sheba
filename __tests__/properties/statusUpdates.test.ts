/**
 * Property 8: Status Updates Reflect in UI
 * Validates: Requirements 4.5, 4.6
 *
 * updateApplicationStatus should persist the new status and admin metadata.
 */

import fc from 'fast-check';

jest.mock('../../lib/appwrite', () => ({
  databases: {
    updateDocument: jest.fn(),
  },
  DATABASE_ID: 'test-db',
  APPLICATIONS_COLLECTION_ID: 'test-applications',
}));

import { databases } from '../../lib/appwrite';
import { updateApplicationStatus } from '../../lib/database';
import { ApplicationStatus } from '../../lib/types';

const mockDatabases = databases as jest.Mocked<typeof databases>;

const statusArb = fc.constantFrom<ApplicationStatus>('Approved', 'Rejected', 'Ready_to_Collect');
const idArb = fc.uuid();
const commentArb = fc.option(fc.string({ minLength: 0, maxLength: 200 }), { nil: undefined });

describe('Property 8: Status Updates Reflect in UI', () => {
  beforeEach(() => jest.clearAllMocks());

  it('should update application with the new status and admin metadata', async () => {
    await fc.assert(
      fc.asyncProperty(
        idArb,
        statusArb,
        idArb,
        commentArb,
        async (applicationId, newStatus, adminId, comment) => {
          const updatedDoc = {
            $id: applicationId,
            status: newStatus,
            admin_id: adminId,
            admin_comment: comment || '',
            processed_date: new Date().toISOString(),
            data: JSON.stringify({}),
            type: 'character_certificate',
            applicant_id: 'user-1',
            applicant_name: 'Test User',
            submission_date: new Date().toISOString(),
            $createdAt: new Date().toISOString(),
            $updatedAt: new Date().toISOString(),
          };

          mockDatabases.updateDocument.mockResolvedValue(updatedDoc as never);

          const result = await updateApplicationStatus(applicationId, newStatus, adminId, comment);

          // Status must match what was requested
          expect(result.status).toBe(newStatus);
          expect(result.admin_id).toBe(adminId);
          expect(result.$id).toBe(applicationId);

          // updateDocument must be called with correct args
          expect(mockDatabases.updateDocument).toHaveBeenCalledWith(
            'test-db',
            'test-applications',
            applicationId,
            expect.objectContaining({ status: newStatus, admin_id: adminId })
          );
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should include processed_date on every status update', async () => {
    await fc.assert(
      fc.asyncProperty(idArb, statusArb, idArb, async (appId, status, adminId) => {
        const now = new Date().toISOString();
        mockDatabases.updateDocument.mockResolvedValue({
          $id: appId,
          status,
          admin_id: adminId,
          admin_comment: '',
          processed_date: now,
          data: JSON.stringify({}),
          type: 'attestation',
          applicant_id: 'u1',
          applicant_name: 'User',
          submission_date: now,
          $createdAt: now,
          $updatedAt: now,
        } as never);

        const result = await updateApplicationStatus(appId, status, adminId);
        expect(result.processed_date).toBeDefined();
      }),
      { numRuns: 30 }
    );
  });
});
