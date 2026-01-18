// Query result formatting service for frontend consumption

import { QueryResult, ColumnInfo } from './types';

export interface FormattedQueryResult {
  data: Record<string, any>[];
  columns: FormattedColumnInfo[];
  pagination: PaginationInfo;
  metadata: ResultMetadata;
}

export interface FormattedColumnInfo {
  name: string;
  displayName: string;
  type: DataType;
  nullable: boolean;
  sortable: boolean;
  filterable: boolean;
  aggregatable: boolean;
  format?: ColumnFormat;
}

export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  offset: number;
}

export interface ResultMetadata {
  executionTime: number;
  rowsReturned: number;
  totalCount: number;
  queryComplexity: QueryComplexity;
  cacheInfo?: CacheInfo;
}

export interface ColumnFormat {
  type: 'currency' | 'percentage' | 'date' | 'datetime' | 'number' | 'text';
  precision?: number;
  currency?: string;
  dateFormat?: string;
  locale?: string;
}

export interface CacheInfo {
  cached: boolean;
  cacheKey?: string;
  cacheExpiry?: Date;
}

export type DataType = 
  | 'string' 
  | 'number' 
  | 'integer' 
  | 'decimal' 
  | 'boolean' 
  | 'date' 
  | 'datetime' 
  | 'timestamp' 
  | 'json' 
  | 'uuid';

export type QueryComplexity = 'simple' | 'moderate' | 'complex' | 'very_complex';

/**
 * Query Result Formatter
 * Formats raw query results for optimal frontend consumption
 */
export class QueryResultFormatter {
  
  /**
   * Format query result for frontend consumption
   */
  static formatResult(
    queryResult: QueryResult,
    options: FormattingOptions = {}
  ): FormattedQueryResult {
    const {
      page = 1,
      pageSize = 50,
      includeMetadata = true,
      formatDates = true,
      formatNumbers = true,
      locale = 'en-US'
    } = options;

    // Format column information
    const formattedColumns = this.formatColumns(queryResult.columns, {
      formatDates,
      formatNumbers,
      locale
    });

    // Format data rows
    const formattedData = this.formatDataRows(
      queryResult.data,
      formattedColumns,
      { formatDates, formatNumbers, locale }
    );

    // Calculate pagination info
    const pagination = this.calculatePagination(
      queryResult.totalCount,
      page,
      pageSize,
      queryResult.data.length
    );

    // Build metadata
    const metadata: ResultMetadata = {
      executionTime: queryResult.executionTime,
      rowsReturned: queryResult.data.length,
      totalCount: queryResult.totalCount,
      queryComplexity: this.assessQueryComplexity(queryResult)
    };

    return {
      data: formattedData,
      columns: formattedColumns,
      pagination,
      metadata: includeMetadata ? metadata : {} as ResultMetadata
    };
  }

  /**
   * Format column information with enhanced metadata
   */
  private static formatColumns(
    columns: ColumnInfo[],
    options: { formatDates: boolean; formatNumbers: boolean; locale: string }
  ): FormattedColumnInfo[] {
    return columns.map(column => {
      const dataType = this.normalizeDataType(column.type);
      const format = this.determineColumnFormat(dataType, options);
      
      return {
        name: column.name,
        displayName: this.generateDisplayName(column.name),
        type: dataType,
        nullable: column.nullable,
        sortable: this.isSortable(dataType),
        filterable: this.isFilterable(dataType),
        aggregatable: this.isAggregatable(dataType),
        format
      };
    });
  }

  /**
   * Format data rows with proper type conversion and formatting
   */
  private static formatDataRows(
    data: Record<string, any>[],
    columns: FormattedColumnInfo[],
    options: { formatDates: boolean; formatNumbers: boolean; locale: string }
  ): Record<string, any>[] {
    return data.map(row => {
      const formattedRow: Record<string, any> = {};
      
      columns.forEach(column => {
        const value = row[column.name];
        formattedRow[column.name] = this.formatValue(value, column, options);
      });
      
      return formattedRow;
    });
  }

  /**
   * Format individual values based on column type and format
   */
  private static formatValue(
    value: any,
    column: FormattedColumnInfo,
    options: { formatDates: boolean; formatNumbers: boolean; locale: string }
  ): any {
    // Handle null/undefined values
    if (value === null || value === undefined) {
      return null;
    }

    // Apply formatting based on column type and format
    switch (column.type) {
      case 'date':
        return options.formatDates ? this.formatDate(value, column.format, options.locale) : value;
      
      case 'datetime':
      case 'timestamp':
        return options.formatDates ? this.formatDateTime(value, column.format, options.locale) : value;
      
      case 'number':
      case 'integer':
      case 'decimal':
        return options.formatNumbers ? this.formatNumber(value, column.format, options.locale) : value;
      
      case 'boolean':
        return Boolean(value);
      
      case 'json':
        return typeof value === 'string' ? JSON.parse(value) : value;
      
      case 'string':
      default:
        return String(value);
    }
  }

  /**
   * Format date values
   */
  private static formatDate(value: any, format?: ColumnFormat, locale: string = 'en-US'): string {
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return String(value);
      }

      if (format?.dateFormat) {
        // Custom date formatting would go here
        // For now, use standard locale formatting
        return date.toLocaleDateString(locale);
      }

      return date.toLocaleDateString(locale);
    } catch (error) {
      return String(value);
    }
  }

  /**
   * Format datetime values
   */
  private static formatDateTime(value: any, format?: ColumnFormat, locale: string = 'en-US'): string {
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return String(value);
      }

      if (format?.dateFormat) {
        // Custom datetime formatting would go here
        return date.toLocaleString(locale);
      }

      return date.toLocaleString(locale);
    } catch (error) {
      return String(value);
    }
  }

  /**
   * Format numeric values
   */
  private static formatNumber(value: any, format?: ColumnFormat, locale: string = 'en-US'): string | number {
    try {
      const num = Number(value);
      if (isNaN(num)) {
        return String(value);
      }

      if (format?.type === 'currency') {
        return new Intl.NumberFormat(locale, {
          style: 'currency',
          currency: format.currency || 'USD',
          minimumFractionDigits: format.precision || 2
        }).format(num);
      }

      if (format?.type === 'percentage') {
        return new Intl.NumberFormat(locale, {
          style: 'percent',
          minimumFractionDigits: format.precision || 2
        }).format(num);
      }

      if (format?.precision !== undefined) {
        return new Intl.NumberFormat(locale, {
          minimumFractionDigits: format.precision,
          maximumFractionDigits: format.precision
        }).format(num);
      }

      return num;
    } catch (error) {
      return String(value);
    }
  }

  /**
   * Calculate pagination information
   */
  private static calculatePagination(
    totalCount: number,
    currentPage: number,
    pageSize: number,
    currentRowCount: number
  ): PaginationInfo {
    const totalPages = Math.ceil(totalCount / pageSize);
    const offset = (currentPage - 1) * pageSize;
    
    return {
      currentPage,
      pageSize,
      totalRows: totalCount,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
      offset
    };
  }

  /**
   * Assess query complexity based on result characteristics
   */
  private static assessQueryComplexity(queryResult: QueryResult): QueryComplexity {
    const columnCount = queryResult.columns.length;
    const rowCount = queryResult.data.length;
    const executionTime = queryResult.executionTime;

    // Simple heuristics for complexity assessment
    if (executionTime > 10000 || columnCount > 20 || rowCount > 10000) {
      return 'very_complex';
    }
    
    if (executionTime > 5000 || columnCount > 10 || rowCount > 1000) {
      return 'complex';
    }
    
    if (executionTime > 1000 || columnCount > 5 || rowCount > 100) {
      return 'moderate';
    }
    
    return 'simple';
  }

  /**
   * Normalize database-specific data types to standard types
   */
  private static normalizeDataType(dbType: string): DataType {
    const type = dbType.toLowerCase();
    
    if (type.includes('int') || type.includes('serial')) {
      return 'integer';
    }
    
    if (type.includes('decimal') || type.includes('numeric') || type.includes('float') || type.includes('double')) {
      return 'decimal';
    }
    
    if (type.includes('bool')) {
      return 'boolean';
    }
    
    if (type.includes('date') && !type.includes('time')) {
      return 'date';
    }
    
    if (type.includes('timestamp') || type.includes('datetime')) {
      return 'datetime';
    }
    
    if (type.includes('json') || type.includes('jsonb')) {
      return 'json';
    }
    
    if (type.includes('uuid')) {
      return 'uuid';
    }
    
    if (type.includes('number')) {
      return 'number';
    }
    
    return 'string';
  }

  /**
   * Determine appropriate column format based on type and options
   */
  private static determineColumnFormat(
    dataType: DataType,
    options: { formatDates: boolean; formatNumbers: boolean; locale: string }
  ): ColumnFormat | undefined {
    switch (dataType) {
      case 'date':
        return options.formatDates ? { type: 'date', locale: options.locale } : undefined;
      
      case 'datetime':
      case 'timestamp':
        return options.formatDates ? { type: 'datetime', locale: options.locale } : undefined;
      
      case 'decimal':
        return options.formatNumbers ? { type: 'number', precision: 2, locale: options.locale } : undefined;
      
      case 'number':
      case 'integer':
        return options.formatNumbers ? { type: 'number', locale: options.locale } : undefined;
      
      default:
        return undefined;
    }
  }

  /**
   * Generate user-friendly display names from column names
   */
  private static generateDisplayName(columnName: string): string {
    return columnName
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  /**
   * Determine if a column type is sortable
   */
  private static isSortable(dataType: DataType): boolean {
    return ['string', 'number', 'integer', 'decimal', 'date', 'datetime', 'timestamp', 'boolean'].includes(dataType);
  }

  /**
   * Determine if a column type is filterable
   */
  private static isFilterable(dataType: DataType): boolean {
    return ['string', 'number', 'integer', 'decimal', 'date', 'datetime', 'timestamp', 'boolean', 'uuid'].includes(dataType);
  }

  /**
   * Determine if a column type supports aggregation
   */
  private static isAggregatable(dataType: DataType): boolean {
    return ['number', 'integer', 'decimal'].includes(dataType);
  }

  /**
   * Format results for CSV export
   */
  static formatForCSV(queryResult: QueryResult): {
    headers: string[];
    rows: string[][];
    metadata: { totalRows: number; executionTime: number };
  } {
    if (!queryResult.data || queryResult.data.length === 0) {
      return {
        headers: [],
        rows: [],
        metadata: {
          totalRows: 0,
          executionTime: queryResult.executionTime
        }
      };
    }

    // Extract headers from column metadata
    const headers = queryResult.columns.map(col => col.name);

    // Convert data rows to string arrays for CSV
    const rows = queryResult.data.map(row => 
      headers.map(header => {
        const value = row[header];
        
        if (value === null || value === undefined) {
          return '';
        }
        
        if (typeof value === 'object') {
          return JSON.stringify(value);
        }
        
        // Escape CSV special characters
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        
        return stringValue;
      })
    );

    return {
      headers,
      rows,
      metadata: {
        totalRows: queryResult.totalCount,
        executionTime: queryResult.executionTime
      }
    };
  }

  /**
   * Format results for Excel export
   */
  static formatForExcel(queryResult: QueryResult): {
    worksheetData: any[][];
    columnTypes: string[];
    metadata: { totalRows: number; executionTime: number };
  } {
    if (!queryResult.data || queryResult.data.length === 0) {
      return {
        worksheetData: [],
        columnTypes: [],
        metadata: {
          totalRows: 0,
          executionTime: queryResult.executionTime
        }
      };
    }

    // Create header row
    const headers = queryResult.columns.map(col => col.name);
    const columnTypes = queryResult.columns.map(col => this.normalizeDataType(col.type));

    // Create data rows with proper type conversion for Excel
    const dataRows = queryResult.data.map(row => 
      headers.map((header, index) => {
        const value = row[header];
        const columnType = columnTypes[index];
        
        if (value === null || value === undefined) {
          return null;
        }
        
        // Convert values to Excel-friendly formats
        switch (columnType) {
          case 'date':
          case 'datetime':
          case 'timestamp':
            return new Date(value);
          
          case 'number':
          case 'integer':
          case 'decimal':
            return Number(value);
          
          case 'boolean':
            return Boolean(value);
          
          case 'json':
            return typeof value === 'string' ? value : JSON.stringify(value);
          
          default:
            return String(value);
        }
      })
    );

    // Combine headers and data
    const worksheetData = [headers, ...dataRows];

    return {
      worksheetData,
      columnTypes,
      metadata: {
        totalRows: queryResult.totalCount,
        executionTime: queryResult.executionTime
      }
    };
  }

  /**
   * Create chunked results for large datasets
   */
  static createChunkedResult(
    queryResult: QueryResult,
    chunkSize: number = 1000
  ): FormattedQueryResult[] {
    const chunks: FormattedQueryResult[] = [];
    const totalChunks = Math.ceil(queryResult.data.length / chunkSize);

    for (let i = 0; i < totalChunks; i++) {
      const startIndex = i * chunkSize;
      const endIndex = Math.min(startIndex + chunkSize, queryResult.data.length);
      
      const chunkData = queryResult.data.slice(startIndex, endIndex);
      const chunkResult: QueryResult = {
        ...queryResult,
        data: chunkData
      };

      const formattedChunk = this.formatResult(chunkResult, {
        page: i + 1,
        pageSize: chunkSize
      });

      chunks.push(formattedChunk);
    }

    return chunks;
  }
}

// Formatting options interface
export interface FormattingOptions {
  page?: number;
  pageSize?: number;
  includeMetadata?: boolean;
  formatDates?: boolean;
  formatNumbers?: boolean;
  locale?: string;
}

export default QueryResultFormatter;