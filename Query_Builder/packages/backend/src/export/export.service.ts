// Export service for generating CSV and Excel files from query results

import * as fs from 'fs/promises';
import * as path from 'path';
import { createObjectCsvWriter } from 'csv-writer';
import * as ExcelJS from 'exceljs';
import { QueryResult } from '../query/types';
import { systemDb } from '../database/clients';
import { ExportFormat } from '../generated/system-client';
import { RBACService } from '../auth/rbac.service';

export interface ExportRequest {
  queryResult: QueryResult;
  format: ExportFormat;
  userId: string;
  filename?: string;
}

export interface ExportResult {
  id: string;
  filePath: string;
  downloadUrl: string;
  fileSize: number;
  expiresAt: Date;
}

export interface ExportOptions {
  maxRows?: number;
  includeHeaders?: boolean;
  dateFormat?: string;
  numberFormat?: string;
}

/**
 * Export Service
 * Handles CSV and Excel export generation with proper formatting and security
 */
export class ExportService {
  private static readonly EXPORT_DIR = path.join(process.cwd(), 'exports');
  private static readonly DEFAULT_EXPIRATION_HOURS = 24;
  private static readonly MAX_FILENAME_LENGTH = 100;
  private static readonly ALLOWED_FILENAME_CHARS = /^[a-zA-Z0-9_\-\s\.]+$/;

  /**
   * Initialize export service - create export directory if it doesn't exist
   */
  static async initialize(): Promise<void> {
    try {
      await fs.access(this.EXPORT_DIR);
    } catch {
      await fs.mkdir(this.EXPORT_DIR, { recursive: true });
    }
  }

  /**
   * Generate CSV export from query results
   */
  static async generateCSVExport(
    request: ExportRequest,
    options: ExportOptions = {}
  ): Promise<ExportResult> {
    // Validate user has export permissions
    await this.validateExportPermissions(request.userId);

    // Apply row limits
    const limitedData = await this.applyRowLimits(request.queryResult.data, request.userId, options.maxRows);

    // Generate filename
    const filename = this.generateFilename(request.filename, 'csv');
    const filePath = path.join(this.EXPORT_DIR, filename);

    // Prepare CSV data
    const csvData = this.prepareCsvData(limitedData, request.queryResult.columns);

    // Create CSV writer
    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: this.createCsvHeaders(request.queryResult.columns),
      encoding: 'utf8'
    });

    // Write CSV file
    await csvWriter.writeRecords(csvData);

    // Get file size
    const stats = await fs.stat(filePath);
    const fileSize = stats.size;

    // Create export record
    const exportRecord = await this.createExportRecord({
      userId: request.userId,
      format: ExportFormat.CSV,
      rowCount: limitedData.length,
      fileSize,
      filename
    });

    return {
      id: exportRecord.id,
      filePath,
      downloadUrl: `/export/${exportRecord.id}/download`,
      fileSize,
      expiresAt: exportRecord.expiresAt
    };
  }

  /**
   * Generate Excel export from query results
   */
  static async generateExcelExport(
    request: ExportRequest,
    options: ExportOptions = {}
  ): Promise<ExportResult> {
    // Validate user has export permissions
    await this.validateExportPermissions(request.userId);

    // Apply row limits
    const limitedData = await this.applyRowLimits(request.queryResult.data, request.userId, options.maxRows);

    // Generate filename
    const filename = this.generateFilename(request.filename, 'xlsx');
    const filePath = path.join(this.EXPORT_DIR, filename);

    // Create workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Query Results');

    // Add headers
    const headers = request.queryResult.columns.map(col => col.name);
    worksheet.addRow(headers);

    // Style headers
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Add data rows
    limitedData.forEach(row => {
      const values = headers.map(header => this.formatCellValue(row[header], options));
      worksheet.addRow(values);
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      if (column.header) {
        column.width = Math.max(column.header.toString().length, 15);
      }
    });

    // Apply data type formatting
    this.applyExcelFormatting(worksheet, request.queryResult.columns, options);

    // Write Excel file
    await workbook.xlsx.writeFile(filePath);

    // Get file size
    const stats = await fs.stat(filePath);
    const fileSize = stats.size;

    // Create export record
    const exportRecord = await this.createExportRecord({
      userId: request.userId,
      format: ExportFormat.XLSX,
      rowCount: limitedData.length,
      fileSize,
      filename
    });

    return {
      id: exportRecord.id,
      filePath,
      downloadUrl: `/export/${exportRecord.id}/download`,
      fileSize,
      expiresAt: exportRecord.expiresAt
    };
  }

  /**
   * Get export by ID for download
   */
  static async getExport(exportId: string, userId: string): Promise<{
    filePath: string;
    filename: string;
    mimeType: string;
  } | null> {
    const exportRecord = await systemDb.export.findFirst({
      where: {
        id: exportId,
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (!exportRecord) {
      return null;
    }

    // Extract filename from download URL or generate from ID
    const filename = exportRecord.downloadUrl?.split('/').pop() || 
                    `export_${exportId}.${exportRecord.format.toLowerCase()}`;
    
    const filePath = path.join(this.EXPORT_DIR, filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return null;
    }

    const mimeType = exportRecord.format === ExportFormat.CSV 
      ? 'text/csv' 
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    return {
      filePath,
      filename,
      mimeType
    };
  }

  /**
   * Clean up expired exports
   */
  static async cleanupExpiredExports(): Promise<number> {
    const expiredExports = await systemDb.export.findMany({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    });

    let deletedCount = 0;

    for (const exportRecord of expiredExports) {
      try {
        // Extract filename from download URL
        const filename = exportRecord.downloadUrl?.split('/').pop();
        if (filename) {
          const filePath = path.join(this.EXPORT_DIR, filename);
          await fs.unlink(filePath);
        }
        
        // Delete database record
        await systemDb.export.delete({
          where: { id: exportRecord.id }
        });
        
        deletedCount++;
      } catch (error) {
        console.error(`Failed to cleanup export ${exportRecord.id}:`, error);
      }
    }

    return deletedCount;
  }

  /**
   * Get user's export history
   */
  static async getUserExports(userId: string, limit: number = 50): Promise<Array<{
    id: string;
    format: ExportFormat;
    rowCount: number;
    fileSize: number;
    createdAt: Date;
    expiresAt: Date;
    isExpired: boolean;
  }>> {
    const exports = await systemDb.export.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    const now = new Date();
    return exports.map(exp => ({
      id: exp.id,
      format: exp.format,
      rowCount: exp.rowCount,
      fileSize: exp.fileSize,
      createdAt: exp.createdAt,
      expiresAt: exp.expiresAt,
      isExpired: exp.expiresAt < now
    }));
  }

  /**
   * Validate user has export permissions and hasn't exceeded daily limits
   */
  private static async validateExportPermissions(userId: string): Promise<void> {
    const permissions = await RBACService.getUserPermissions(userId);
    
    if (!permissions.canExport) {
      throw new Error('User does not have export permissions');
    }

    // Check daily export limits
    await this.checkDailyExportLimits(userId, permissions);
  }

  /**
   * Check if user has exceeded daily export limits
   */
  private static async checkDailyExportLimits(userId: string, userPermissions: any): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get today's export count
    const todayExportCount = await systemDb.export.count({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    const limits = this.getRoleExportLimits(userPermissions);
    
    if (todayExportCount >= limits.maxExportsPerDay) {
      throw new Error(`Daily export limit exceeded. Maximum ${limits.maxExportsPerDay} exports allowed per day.`);
    }
  }

  /**
   * Apply row limits based on user permissions and options
   */
  private static async applyRowLimits(
    data: Record<string, any>[],
    userId: string,
    maxRows?: number
  ): Promise<Record<string, any>[]> {
    // Get user permissions to determine export limits
    const userPermissions = await RBACService.getUserPermissions(userId);
    
    // Calculate effective limit based on user role and request
    const roleLimits = this.getRoleExportLimits(userPermissions);
    const effectiveLimit = Math.min(
      maxRows || roleLimits.maxExportRows,
      roleLimits.maxExportRows,
      data.length
    );
    
    if (data.length > effectiveLimit) {
      throw new Error(`Export limit exceeded. Maximum ${effectiveLimit} rows allowed for your role.`);
    }
    
    return data.slice(0, effectiveLimit);
  }

  /**
   * Get export limits based on user role
   */
  private static getRoleExportLimits(userPermissions: any): {
    maxExportRows: number;
    maxFileSize: number;
    maxExportsPerDay: number;
  } {
    // Extract role name from permissions (this would be better stored in the permissions object)
    const maxRowLimit = userPermissions.maxRowLimit;
    
    // Define export limits based on row limits (could be moved to database configuration)
    if (maxRowLimit >= 100000) {
      // Admin role
      return { maxExportRows: 100000, maxFileSize: 100 * 1024 * 1024, maxExportsPerDay: 100 };
    } else if (maxRowLimit >= 50000) {
      // Analyst role
      return { maxExportRows: 50000, maxFileSize: 50 * 1024 * 1024, maxExportsPerDay: 50 };
    } else if (maxRowLimit >= 10000) {
      // Viewer role
      return { maxExportRows: 10000, maxFileSize: 10 * 1024 * 1024, maxExportsPerDay: 20 };
    } else {
      // Guest role
      return { maxExportRows: 1000, maxFileSize: 1 * 1024 * 1024, maxExportsPerDay: 5 };
    }
  }

  /**
   * Prepare CSV data with proper formatting
   */
  private static prepareCsvData(
    data: Record<string, any>[],
    columns: Array<{ name: string; type: string; nullable: boolean }>
  ): Record<string, any>[] {
    return data.map(row => {
      const formattedRow: Record<string, any> = {};
      
      columns.forEach(column => {
        const value = row[column.name];
        formattedRow[column.name] = this.formatCsvValue(value, column.type);
      });
      
      return formattedRow;
    });
  }

  /**
   * Create CSV headers configuration
   */
  private static createCsvHeaders(
    columns: Array<{ name: string; type: string; nullable: boolean }>
  ): Array<{ id: string; title: string }> {
    return columns.map(column => ({
      id: column.name,
      title: column.name
    }));
  }

  /**
   * Format value for CSV output
   */
  private static formatCsvValue(value: any, dataType: string): string {
    if (value === null || value === undefined) {
      return '';
    }

    if (dataType.includes('date') || dataType.includes('timestamp')) {
      return value instanceof Date ? value.toISOString() : String(value);
    }

    if (dataType.includes('boolean')) {
      return value ? 'true' : 'false';
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  }

  /**
   * Format value for Excel cell
   */
  private static formatCellValue(value: any, options: ExportOptions): any {
    if (value === null || value === undefined) {
      return null;
    }

    if (value instanceof Date) {
      return value;
    }

    if (typeof value === 'boolean') {
      return value;
    }

    if (typeof value === 'number') {
      return value;
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  }

  /**
   * Apply Excel formatting based on data types
   */
  private static applyExcelFormatting(
    worksheet: ExcelJS.Worksheet,
    columns: Array<{ name: string; type: string; nullable: boolean }>,
    options: ExportOptions
  ): void {
    columns.forEach((column, index) => {
      const columnLetter = String.fromCharCode(65 + index); // A, B, C, etc.
      const excelColumn = worksheet.getColumn(columnLetter);

      if (column.type.includes('date') || column.type.includes('timestamp')) {
        excelColumn.numFmt = options.dateFormat || 'yyyy-mm-dd hh:mm:ss';
      } else if (column.type.includes('decimal') || column.type.includes('float')) {
        excelColumn.numFmt = options.numberFormat || '#,##0.00';
      } else if (column.type.includes('int')) {
        excelColumn.numFmt = '#,##0';
      }
    });
  }

  /**
   * Generate safe filename
   */
  private static generateFilename(requestedFilename?: string, extension?: string): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const baseFilename = requestedFilename || `export_${timestamp}`;
    
    // Sanitize filename
    let sanitized = baseFilename
      .substring(0, this.MAX_FILENAME_LENGTH)
      .replace(/[^a-zA-Z0-9_\-\s\.]/g, '_');

    if (!this.ALLOWED_FILENAME_CHARS.test(sanitized)) {
      sanitized = `export_${timestamp}`;
    }

    // Add extension if provided
    if (extension && !sanitized.endsWith(`.${extension}`)) {
      sanitized += `.${extension}`;
    }

    return sanitized;
  }

  /**
   * Create export record in database
   */
  private static async createExportRecord(data: {
    userId: string;
    format: ExportFormat;
    rowCount: number;
    fileSize: number;
    filename: string;
  }): Promise<{
    id: string;
    expiresAt: Date;
  }> {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + this.DEFAULT_EXPIRATION_HOURS);

    const exportRecord = await systemDb.export.create({
      data: {
        format: data.format,
        rowCount: data.rowCount,
        fileSize: data.fileSize,
        downloadUrl: '', // Will be updated after we have the ID
        expiresAt,
        createdAt: new Date()
      }
    });

    // Generate secure download URL with the export ID
    const secureUrl = this.generateSecureDownloadUrl(exportRecord.id, data.filename);
    
    // Update the record with the secure URL
    await systemDb.export.update({
      where: { id: exportRecord.id },
      data: { downloadUrl: secureUrl }
    });

    return {
      id: exportRecord.id,
      expiresAt: exportRecord.expiresAt
    };
  }

  /**
   * Get export statistics for a user
   */
  static async getExportStats(userId: string, timeRange?: { start: Date; end: Date }): Promise<{
    totalExports: number;
    csvExports: number;
    xlsxExports: number;
    totalRows: number;
    totalFileSize: number;
  }> {
    const whereClause: any = { userId };
    
    if (timeRange) {
      whereClause.createdAt = {
        gte: timeRange.start,
        lte: timeRange.end
      };
    }

    const stats = await systemDb.export.aggregate({
      where: whereClause,
      _count: { id: true },
      _sum: { rowCount: true, fileSize: true }
    });

    const csvCount = await systemDb.export.count({
      where: { ...whereClause, format: ExportFormat.CSV }
    });

    const xlsxCount = await systemDb.export.count({
      where: { ...whereClause, format: ExportFormat.XLSX }
    });

    return {
      totalExports: stats._count.id || 0,
      csvExports: csvCount,
      xlsxExports: xlsxCount,
      totalRows: stats._sum.rowCount || 0,
      totalFileSize: stats._sum.fileSize || 0
    };
  }

  /**
   * Generate secure download URL with expiration
   */
  private static generateSecureDownloadUrl(exportId: string, filename: string): string {
    // In production, this would include a signed token or hash
    // For now, using a simple URL structure
    const timestamp = Date.now();
    const hash = this.generateUrlHash(exportId, timestamp);
    return `/export/${exportId}/download?t=${timestamp}&h=${hash}&f=${encodeURIComponent(filename)}`;
  }

  /**
   * Generate URL hash for security (simple implementation)
   */
  private static generateUrlHash(exportId: string, timestamp: number): string {
    // In production, use proper HMAC with secret key
    const data = `${exportId}:${timestamp}:${process.env.EXPORT_SECRET || 'default-secret'}`;
    return Buffer.from(data).toString('base64').substring(0, 16);
  }

  /**
   * Validate download URL security hash
   */
  static validateDownloadUrl(exportId: string, timestamp: string, hash: string): boolean {
    try {
      const expectedHash = this.generateUrlHash(exportId, parseInt(timestamp));
      return hash === expectedHash;
    } catch {
      return false;
    }
  }
}