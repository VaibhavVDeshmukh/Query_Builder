// Property-based tests for export system
// **Feature: query-builder-platform, Property 20: Export Format Correctness**
// **Feature: query-builder-platform, Property 21: Export Limit Enforcement**
// **Feature: query-builder-platform, Property 22: Export Metadata Tracking**
// **Feature: query-builder-platform, Property 23: Secure Download Links**

import * as fc from 'fast-check';
import * as fs from 'fs/promises';
import { ExportService } from '../../export/export.service';
import { ExportFormat } from '../../generated/system-client';
import { systemDb } from '../../database/clients';
import { QueryResult } from '../../query/types';
import { createTestUser, createTestRole } from '../utils/generators';

describe('Export System Property Tests', () => {
  let testUserId: string;
  let testRoleId: string;

  beforeAll(async () => {
    // Initialize export service
    await ExportService.initialize();

    // Create test role and user
    const role = await createTestRole('test-export-role', 'Test Export Role');
    testRoleId = role.id;
    
    const user = await createTestUser('export-test@example.com', 'password123', testRoleId);
    testUserId = user.id;
  });

  afterAll(async () => {
    // Cleanup test data
    try {
      await systemDb.export.deleteMany({ where: { userId: testUserId } });
      await systemDb.user.delete({ where: { id: testUserId } });
      await systemDb.role.delete({ where: { id: testRoleId } });
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  });

  afterEach(async () => {
    // Clean up exports after each test
    try {
      await systemDb.export.deleteMany({ where: { userId: testUserId } });
    } catch (error) {
      console.error('Export cleanup error:', error);
    }
  });

  /**
   * Property 20: Export Format Correctness
   * **Validates: Requirements 5.1, 5.2**
   */
  describe('Property 20: Export Format Correctness', () => {
    test('CSV exports should be properly formatted', async () => {
      const queryResult: QueryResult = {
        data: [
          { id: 1, name: 'test1', value: 100.5 },
          { id: 2, name: 'test2', value: 200.0 }
        ],
        totalCount: 2,
        executionTime: 100,
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'name', type: 'varchar', nullable: false },
          { name: 'value', type: 'decimal', nullable: true }
        ]
      };

      const exportRequest = {
        queryResult,
        format: ExportFormat.CSV,
        userId: testUserId,
        filename: 'test-csv'
      };

      const result = await ExportService.generateCSVExport(exportRequest);

      // Verify export result structure
      expect(result.id).toBeDefined();
      expect(result.filePath).toBeDefined();
      expect(result.downloadUrl).toBeDefined();
      expect(result.fileSize).toBeGreaterThan(0);
      expect(result.expiresAt).toBeInstanceOf(Date);

      // Verify file exists
      const fileExists = await fs.access(result.filePath).then(() => true).catch(() => false);
      expect(fileExists).toBe(true);

      // Read and verify CSV content
      const csvContent = await fs.readFile(result.filePath, 'utf-8');
      const lines = csvContent.trim().split('\n');
      
      // Should have header + data rows
      expect(lines.length).toBe(3); // header + 2 data rows
      
      // Verify header
      expect(lines[0]).toContain('id');
      expect(lines[0]).toContain('name');
      expect(lines[0]).toContain('value');

      // Cleanup
      await fs.unlink(result.filePath).catch(() => {});
    }, 30000);

    test('Excel exports should be properly formatted', async () => {
      const queryResult: QueryResult = {
        data: [
          { id: 1, name: 'test1', value: 100.5 }
        ],
        totalCount: 1,
        executionTime: 100,
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'name', type: 'varchar', nullable: false },
          { name: 'value', type: 'decimal', nullable: true }
        ]
      };

      const exportRequest = {
        queryResult,
        format: ExportFormat.XLSX,
        userId: testUserId,
        filename: 'test-excel'
      };

      const result = await ExportService.generateExcelExport(exportRequest);

      // Verify export result structure
      expect(result.id).toBeDefined();
      expect(result.filePath).toBeDefined();
      expect(result.downloadUrl).toBeDefined();
      expect(result.fileSize).toBeGreaterThan(0);
      expect(result.expiresAt).toBeInstanceOf(Date);

      // Verify file exists and has correct extension
      const fileExists = await fs.access(result.filePath).then(() => true).catch(() => false);
      expect(fileExists).toBe(true);
      expect(result.filePath).toMatch(/\.xlsx$/);

      // Cleanup
      await fs.unlink(result.filePath).catch(() => {});
    }, 30000);
  });

  /**
   * Property 21: Export Limit Enforcement
   * **Validates: Requirements 5.3**
   */
  describe('Property 21: Export Limit Enforcement', () => {
    test('Export should enforce row limits', async () => {
      // Create large dataset that exceeds limits (guest user has 1000 row limit)
      const largeData = Array.from({ length: 2000 }, (_, i) => ({
        id: i + 1,
        name: `Item ${i + 1}`
      }));

      const queryResult: QueryResult = {
        data: largeData,
        totalCount: 2000,
        executionTime: 100,
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'name', type: 'varchar', nullable: false }
        ]
      };

      const exportRequest = {
        queryResult,
        format: ExportFormat.CSV,
        userId: testUserId,
        filename: 'test-large'
      };

      // Should throw error for exceeding limits
      await expect(ExportService.generateCSVExport(exportRequest))
        .rejects
        .toThrow(/export limit/i);
    }, 30000);
  });

  /**
   * Property 22: Export Metadata Tracking
   * **Validates: Requirements 5.4**
   */
  describe('Property 22: Export Metadata Tracking', () => {
    test('Export metadata should be tracked in database', async () => {
      const queryResult: QueryResult = {
        data: [{ id: 1, name: 'test' }],
        totalCount: 1,
        executionTime: 100,
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'name', type: 'varchar', nullable: false }
        ]
      };

      const exportRequest = {
        queryResult,
        format: ExportFormat.CSV,
        userId: testUserId,
        filename: 'test-metadata'
      };

      const result = await ExportService.generateCSVExport(exportRequest);

      // Verify export record exists in database
      const exportRecord = await systemDb.export.findUnique({
        where: { id: result.id }
      });

      expect(exportRecord).toBeDefined();
      expect(exportRecord!.userId).toBe(testUserId);
      expect(exportRecord!.format).toBe(ExportFormat.CSV);
      expect(exportRecord!.rowCount).toBe(1);
      expect(exportRecord!.fileSize).toBeGreaterThan(0);
      expect(exportRecord!.downloadUrl).toBeDefined();
      expect(exportRecord!.expiresAt).toBeInstanceOf(Date);
      expect(exportRecord!.createdAt).toBeInstanceOf(Date);

      // Verify expiration is in the future
      expect(exportRecord!.expiresAt.getTime()).toBeGreaterThan(Date.now());

      // Cleanup
      await fs.unlink(result.filePath).catch(() => {});
    }, 30000);
  });

  /**
   * Property 23: Secure Download Links
   * **Validates: Requirements 5.5**
   */
  describe('Property 23: Secure Download Links', () => {
    test('Download URLs should have valid security hashes', async () => {
      const queryResult: QueryResult = {
        data: [{ id: 1, name: 'test' }],
        totalCount: 1,
        executionTime: 100,
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'name', type: 'varchar', nullable: false }
        ]
      };

      const exportRequest = {
        queryResult,
        format: ExportFormat.CSV,
        userId: testUserId,
        filename: 'test-security'
      };

      const result = await ExportService.generateCSVExport(exportRequest);

      // Parse download URL to extract security parameters
      const url = new URL(result.downloadUrl, 'http://localhost');
      const timestamp = url.searchParams.get('t');
      const hash = url.searchParams.get('h');

      expect(timestamp).toBeDefined();
      expect(hash).toBeDefined();

      // Verify hash validation works
      const isValidHash = ExportService.validateDownloadUrl(result.id, timestamp!, hash!);
      expect(isValidHash).toBe(true);

      // Verify invalid hash is rejected
      const isInvalidHash = ExportService.validateDownloadUrl(result.id, timestamp!, 'invalid-hash');
      expect(isInvalidHash).toBe(false);

      // Cleanup
      await fs.unlink(result.filePath).catch(() => {});
    }, 30000);

    test('Expired exports should not be accessible', async () => {
      const queryResult: QueryResult = {
        data: [{ id: 1, name: 'test' }],
        totalCount: 1,
        executionTime: 100,
        columns: [
          { name: 'id', type: 'integer', nullable: false },
          { name: 'name', type: 'varchar', nullable: false }
        ]
      };

      const exportRequest = {
        queryResult,
        format: ExportFormat.CSV,
        userId: testUserId,
        filename: 'test-expired'
      };

      const result = await ExportService.generateCSVExport(exportRequest);

      // Manually expire the export
      await systemDb.export.update({
        where: { id: result.id },
        data: { expiresAt: new Date(Date.now() - 1000) }
      });

      // Try to get the expired export
      const expiredExport = await ExportService.getExport(result.id, testUserId);
      expect(expiredExport).toBeNull();

      // Cleanup
      await fs.unlink(result.filePath).catch(() => {});
    }, 30000);
  });
});