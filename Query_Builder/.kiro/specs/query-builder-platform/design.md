# Design Document: Query Builder Platform

## Overview

The Query Builder Platform is a secure, production-ready web application that enables users to construct, execute, and manage database queries through an intuitive visual interface. The system employs a multi-database architecture with strict security controls, role-based access management, and comprehensive audit logging.

The platform consists of a React TypeScript frontend with Redux state management and a Node.js Express backend using Prisma ORM for database operations. All queries are represented as JSON structures and validated through Zod schemas, ensuring no raw SQL exposure while maintaining type safety throughout the system.

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React + TypeScript UI]
        QB[Query Builder Component]
        RT[Results Table - Virtuoso]
        EX[Export Components]
        AUTH[Authentication]
    end
    
    subgraph "API Layer"
        API[Express.js API Server]
        MW[Middleware Stack]
        RBAC[RBAC Middleware]
        RATE[Rate Limiting]
        VAL[Zod Validation]
    end
    
    subgraph "Business Logic"
        QE[Query Engine]
        SI[Schema Introspector]
        EE[Export Engine]
        AL[Audit Logger]
        SQ[Saved Queries Manager]
    end
    
    subgraph "Data Layer"
        SDB[(System Database)]
        CDB[(Client Database)]
        PC1[Prisma Client - System]
        PC2[Prisma Client - Client]
    end
    
    UI --> API
    QB --> API
    RT --> API
    EX --> API
    AUTH --> API
    
    API --> MW
    MW --> RBAC
    MW --> RATE
    MW --> VAL
    
    MW --> QE
    MW --> SI
    MW --> EE
    MW --> AL
    MW --> SQ
    
    QE --> PC1
    QE --> PC2
    SI --> PC2
    EE --> PC2
    AL --> PC1
    SQ --> PC1
    
    PC1 --> SDB
    PC2 --> CDB
```

### Multi-Database Strategy

The system employs two separate Prisma clients to manage distinct database connections:

1. **System Database (PostgreSQL)**: Stores application metadata, user management, audit logs, and saved queries
2. **Client Database (PostgreSQL)**: Contains business data that users query against (read-only access)

This separation ensures security isolation, independent scaling, and clear data ownership boundaries.

### Technology Stack Integration

**Frontend Stack:**
- React 18 with TypeScript for type-safe component development
- Redux Toolkit for predictable state management
- React Query (TanStack Query) for server state management and caching
- Tailwind CSS for utility-first styling
- React Virtuoso for efficient large dataset rendering
- React Query Builder library for visual query construction

**Backend Stack:**
- Node.js with Express.js for the API server
- TypeScript for end-to-end type safety
- Prisma ORM for type-safe database operations
- Zod for runtime schema validation
- JWT for stateless authentication
- Express Rate Limit for API protection

## Components and Interfaces

### Frontend Components

#### Query Builder Component
```typescript
interface QueryBuilderProps {
  schema: DatabaseSchema;
  initialQuery?: QueryJSON;
  onQueryChange: (query: QueryJSON) => void;
  permissions: UserPermissions;
}

interface QueryJSON {
  select: SelectClause[];
  from: string;
  joins?: JoinClause[];
  where?: WhereClause[];
  groupBy?: string[];
  having?: WhereClause[];
  orderBy?: OrderByClause[];
  limit?: number;
  offset?: number;
}
```

The Query Builder uses the react-querybuilder library as its foundation, extended with custom components for join management, aggregation functions, and permission-aware field selection.

#### Results Table Component
```typescript
interface ResultsTableProps {
  data: QueryResult[];
  columns: ColumnDefinition[];
  loading: boolean;
  onExport: (format: 'csv' | 'xlsx') => void;
  pagination: PaginationState;
}
```

Implements React Virtuoso for efficient rendering of large datasets, supporting both fixed and dynamic row heights based on content.

#### Authentication Components
```typescript
interface LoginFormProps {
  onLogin: (credentials: LoginCredentials) => Promise<void>;
  loading: boolean;
  error?: string;
}

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: Permission[];
}
```

### Backend API Interfaces

#### Query Engine Interface
```typescript
interface QueryEngine {
  executeQuery(queryJson: QueryJSON, userId: string): Promise<QueryResult>;
  validateQuery(queryJson: QueryJSON, permissions: UserPermissions): ValidationResult;
  buildPrismaQuery(queryJson: QueryJSON): PrismaQuery;
}

interface QueryResult {
  data: Record<string, any>[];
  totalCount: number;
  executionTime: number;
  columns: ColumnInfo[];
}
```

#### Schema Introspection Interface
```typescript
interface SchemaIntrospector {
  discoverSchema(): Promise<DatabaseSchema>;
  refreshMetadata(): Promise<void>;
  getTablePermissions(userId: string): Promise<TablePermissions[]>;
}

interface DatabaseSchema {
  tables: TableMetadata[];
  relationships: RelationshipMetadata[];
  lastUpdated: Date;
}
```

#### RBAC System Interface
```typescript
interface RBACSystem {
  authenticateUser(token: string): Promise<User>;
  checkTablePermission(userId: string, tableName: string, action: Action): boolean;
  checkColumnPermission(userId: string, tableName: string, columnName: string): boolean;
  getUserPermissions(userId: string): Promise<UserPermissions>;
}

interface UserPermissions {
  tables: Record<string, TablePermission>;
  maxRowLimit: number;
  canExport: boolean;
  canSaveQueries: boolean;
}
```

## Data Models

### System Database Schema

```prisma
// System Database Schema
model User {
  id          String   @id @default(cuid())
  email       String   @unique
  password    String
  firstName   String
  lastName    String
  roleId      String
  role        Role     @relation(fields: [roleId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  savedQueries SavedQuery[]
  queryLogs    QueryLog[]
  exports      Export[]
}

model Role {
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  createdAt   DateTime @default(now())
  
  users       User[]
  permissions Permission[]
}

model Permission {
  id         String          @id @default(cuid())
  roleId     String
  role       Role            @relation(fields: [roleId], references: [id])
  tableName  String
  columnName String?
  action     PermissionAction
  createdAt  DateTime        @default(now())
  
  @@unique([roleId, tableName, columnName, action])
}

model SavedQuery {
  id          String   @id @default(cuid())
  name        String
  description String?
  queryJson   Json
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model QueryLog {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  queryJson     Json
  executionTime Int
  rowCount      Int
  success       Boolean
  errorMessage  String?
  createdAt     DateTime @default(now())
}

model Export {
  id         String     @id @default(cuid())
  userId     String
  user       User       @relation(fields: [userId], references: [id])
  format     ExportFormat
  rowCount   Int
  fileSize   Int
  downloadUrl String?
  expiresAt  DateTime
  createdAt  DateTime   @default(now())
}

model QBTable {
  id          String     @id @default(cuid())
  name        String     @unique
  displayName String
  description String?
  isActive    Boolean    @default(true)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  
  columns     QBColumn[]
  relationships QBRelationship[] @relation("FromTable")
  targetRelationships QBRelationship[] @relation("ToTable")
}

model QBColumn {
  id          String     @id @default(cuid())
  tableId     String
  table       QBTable    @relation(fields: [tableId], references: [id])
  name        String
  displayName String
  dataType    String
  isNullable  Boolean
  isPrimaryKey Boolean   @default(false)
  isForeignKey Boolean   @default(false)
  description String?
  createdAt   DateTime   @default(now())
  
  @@unique([tableId, name])
}

model QBRelationship {
  id           String   @id @default(cuid())
  fromTableId  String
  fromTable    QBTable  @relation("FromTable", fields: [fromTableId], references: [id])
  toTableId    String
  toTable      QBTable  @relation("ToTable", fields: [toTableId], references: [id])
  fromColumn   String
  toColumn     String
  relationshipType RelationshipType
  createdAt    DateTime @default(now())
  
  @@unique([fromTableId, toTableId, fromColumn, toColumn])
}

enum PermissionAction {
  READ
  EXPORT
}

enum ExportFormat {
  CSV
  XLSX
}

enum RelationshipType {
  ONE_TO_ONE
  ONE_TO_MANY
  MANY_TO_ONE
  MANY_TO_MANY
}
```

### Query JSON Structure

The system uses a standardized JSON format for representing queries:

```typescript
interface QueryJSON {
  select: SelectClause[];
  from: string;
  joins?: JoinClause[];
  where?: WhereClause[];
  groupBy?: string[];
  having?: WhereClause[];
  orderBy?: OrderByClause[];
  limit?: number;
  offset?: number;
}

interface SelectClause {
  column: string;
  alias?: string;
  aggregation?: 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX';
  table?: string; // For joined tables
}

interface JoinClause {
  type: 'INNER' | 'LEFT' | 'RIGHT';
  table: string;
  on: {
    left: string;
    right: string;
  };
}

interface WhereClause {
  column: string;
  operator: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE' | 'IN' | 'BETWEEN';
  value: any;
  table?: string;
  logicalOperator?: 'AND' | 'OR';
}

interface OrderByClause {
  column: string;
  direction: 'ASC' | 'DESC';
  table?: string;
}
```

This JSON structure provides a secure abstraction layer that prevents SQL injection while maintaining query expressiveness.

## Correctness Properties

Now I need to analyze the acceptance criteria to determine which ones can be tested as properties:

<function_calls>
<invoke name="prework">
<parameter name="featureName">query-builder-platform

### Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The following properties define the correctness requirements for the Query Builder Platform, derived from the acceptance criteria and designed for property-based testing validation.

#### Property 1: Permission-Based UI Display
*For any* user with specific table and column permissions, the Query Builder interface should display exactly those tables and columns the user has access to, and no others.
**Validates: Requirements 1.1**

#### Property 2: Data Type Appropriate Operators
*For any* column with a specific data type, the Query Builder should provide only the operators that are semantically valid for that data type (e.g., numeric operators for numbers, string operators for text).
**Validates: Requirements 1.2**

#### Property 3: Multi-Column Sorting Configuration
*For any* query configuration, the Query Builder should accept multiple sort columns with independent ascending/descending directions for each column.
**Validates: Requirements 1.3**

#### Property 4: Role-Based Pagination Limits
*For any* user role and pagination request, the system should enforce the maximum row limit defined for that role and reject requests exceeding the limit.
**Validates: Requirements 1.4**

#### Property 5: Numeric Column Aggregations
*For any* column selection, aggregation functions (COUNT, SUM, AVG, MIN, MAX) should only be available for numeric data types.
**Validates: Requirements 1.5**

#### Property 6: Relationship-Constrained Joins
*For any* join operation request, the system should only allow joins between tables that have defined relationships in the metadata.
**Validates: Requirements 1.6**

#### Property 7: JSON Query Representation
*For any* query constructed through the interface, the output should be valid JSON format containing no raw SQL strings or SQL keywords.
**Validates: Requirements 1.7**

#### Property 8: Comprehensive Query Validation
*For any* submitted query JSON, the system should validate against Zod schemas, enforce RBAC permissions, and only allow operations on whitelisted tables and columns.
**Validates: Requirements 2.1, 2.2, 2.5, 10.6**

#### Property 9: Prisma-Only Query Execution
*For any* query execution, the system should use only Prisma ORM operations without generating or executing raw SQL statements.
**Validates: Requirements 2.3**

#### Property 10: Rate Limiting Enforcement
*For any* user making rapid requests, the system should enforce rate limits and reject requests with appropriate error messages when limits are exceeded.
**Validates: Requirements 2.4, 10.1**

#### Property 11: Security Violation Logging
*For any* unauthorized query attempt, the system should reject the query and create an audit log entry with complete context information.
**Validates: Requirements 2.6**

#### Property 12: Complete Schema Discovery
*For any* schema introspection operation, the discovered metadata should match the actual database schema including all tables, columns, data types, and foreign key relationships.
**Validates: Requirements 3.1, 3.2**

#### Property 13: Metadata Storage Consistency
*For any* schema introspection result, all discovered metadata should be correctly stored in the System Database with proper referential integrity.
**Validates: Requirements 3.3**

#### Property 14: Schema Change Compatibility
*For any* schema update operation, existing saved queries should remain valid and executable unless they reference removed elements.
**Validates: Requirements 3.5**

#### Property 15: Complete Query Persistence
*For any* saved query operation, the system should store the complete query JSON along with all metadata (name, description, creator, timestamps).
**Validates: Requirements 4.1**

#### Property 16: Permission-Filtered Query Access
*For any* user requesting saved queries, the system should return only queries the user has permission to access based on their role.
**Validates: Requirements 4.2**

#### Property 17: Query Version History
*For any* query update operation, the system should maintain complete version history while preserving the ability to access previous versions.
**Validates: Requirements 4.3**

#### Property 18: Soft Deletion with Audit Trail
*For any* query deletion operation, the system should perform soft deletion and create comprehensive audit trail entries.
**Validates: Requirements 4.4**

#### Property 19: Role-Based Query Sharing
*For any* query sharing operation, the system should enforce role-based permissions to determine sharing eligibility.
**Validates: Requirements 4.5**

#### Property 20: Export Format Correctness
*For any* export request (CSV or XLSX), the generated file should be properly formatted according to the respective format specifications and contain all requested data.
**Validates: Requirements 5.1, 5.2**

#### Property 21: Export Limit Enforcement
*For any* export operation, the system should enforce row limits based on user role and system configuration, rejecting requests that exceed limits.
**Validates: Requirements 5.3**

#### Property 22: Export Metadata Tracking
*For any* completed export, the system should store complete metadata including format, row count, file size, and expiration information.
**Validates: Requirements 5.4**

#### Property 23: Secure Download Links
*For any* generated download link, the system should enforce expiration times and invalidate links after the specified duration.
**Validates: Requirements 5.5**

#### Property 24: Comprehensive Audit Logging
*For any* system operation (query execution, export, error), the audit logger should capture complete context including user information, timestamps, and operation details.
**Validates: Requirements 6.1, 6.2, 6.3**

#### Property 25: Log Storage and Retention
*For any* audit log entry, the system should store logs in the System Database with appropriate retention policies and access controls.
**Validates: Requirements 6.4, 6.5**

#### Property 26: JWT Authentication Flow
*For any* login operation, the system should generate JWT tokens with appropriate expiration times and validate tokens on all subsequent API requests.
**Validates: Requirements 7.1, 7.2**

#### Property 27: Hierarchical Permission Enforcement
*For any* permission check, the system should correctly evaluate table and column access based on user roles, including hierarchical role inheritance.
**Validates: Requirements 7.3, 7.4, 7.5**

#### Property 28: Session Expiration Handling
*For any* expired session, the system should require re-authentication and reject requests with expired tokens.
**Validates: Requirements 7.6**

#### Property 29: Virtualized Rendering Performance
*For any* large result set display, the system should use virtualized rendering to maintain performance regardless of dataset size.
**Validates: Requirements 8.1**

#### Property 30: Server-Side Pagination
*For any* result set exceeding display limits, the system should implement server-side pagination with proper offset and limit handling.
**Validates: Requirements 8.2**

#### Property 31: Database Separation Architecture
*For any* data operation, the system should maintain strict separation between System Database (application data) and Client Database (business data) using separate Prisma clients.
**Validates: Requirements 9.1, 9.2, 9.3**

#### Property 32: Referential Integrity Maintenance
*For any* database operation on the System Database, referential integrity constraints should be maintained and violations should be prevented.
**Validates: Requirements 9.4**

#### Property 33: Query Timeout Enforcement
*For any* long-running query, the system should enforce timeout limits to prevent resource exhaustion and return appropriate error messages.
**Validates: Requirements 10.2**

#### Property 34: Secure Error Handling
*For any* error condition, the system should provide appropriate error messages that do not expose system internals or sensitive information.
**Validates: Requirements 10.3**

## Error Handling

### Error Classification and Response Strategy

The system implements a comprehensive error handling strategy with standardized error responses and appropriate HTTP status codes:

#### Validation Errors (400 Bad Request)
- Zod schema validation failures
- Invalid query JSON structure
- Missing required fields
- Data type mismatches

#### Authentication Errors (401 Unauthorized)
- Missing JWT tokens
- Expired tokens
- Invalid token signatures
- Malformed authentication headers

#### Authorization Errors (403 Forbidden)
- Insufficient permissions for table access
- Column-level permission violations
- Role-based operation restrictions
- Export limit violations

#### Resource Errors (404 Not Found)
- Non-existent saved queries
- Invalid table or column references
- Missing metadata entries

#### Rate Limiting Errors (429 Too Many Requests)
- Query execution rate limits exceeded
- Export generation limits exceeded
- API endpoint rate limits exceeded

#### Server Errors (500 Internal Server Error)
- Database connection failures
- Prisma operation errors
- Unexpected system exceptions
- Export generation failures

### Error Response Format

All errors follow a standardized JSON response format:

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
    requestId: string;
  };
}
```

### Error Logging and Monitoring

All errors are logged to the System Database with complete context:
- User information (when available)
- Request details and parameters
- Stack traces (sanitized for security)
- System state at time of error
- Performance metrics

## Testing Strategy

### Dual Testing Approach

The Query Builder Platform employs a comprehensive testing strategy combining unit tests and property-based tests to ensure correctness and reliability:

**Unit Tests:**
- Verify specific examples and edge cases
- Test integration points between components
- Validate error conditions and boundary cases
- Ensure proper component behavior with known inputs

**Property-Based Tests:**
- Verify universal properties across all inputs
- Test system behavior with randomized data
- Validate correctness properties defined in this document
- Ensure comprehensive input coverage through randomization

### Property-Based Testing Configuration

**Testing Framework:** Jest with fast-check library for property-based testing
**Test Configuration:**
- Minimum 100 iterations per property test
- Each property test references its corresponding design document property
- Tag format: **Feature: query-builder-platform, Property {number}: {property_text}**

**Test Categories:**

1. **Query Validation Properties** (Properties 8, 10, 11)
   - Generate random query JSON structures
   - Test validation against various user permissions
   - Verify rate limiting and security controls

2. **Permission Enforcement Properties** (Properties 1, 4, 16, 27)
   - Generate random user roles and permissions
   - Test access control across all system components
   - Verify hierarchical permission inheritance

3. **Data Integrity Properties** (Properties 12, 13, 15, 32)
   - Generate random database schemas and metadata
   - Test schema discovery and storage consistency
   - Verify referential integrity maintenance

4. **Export and Audit Properties** (Properties 20, 22, 24, 25)
   - Generate random datasets for export testing
   - Test format correctness and metadata tracking
   - Verify comprehensive audit logging

5. **Authentication and Session Properties** (Properties 26, 28)
   - Generate random JWT tokens and expiration times
   - Test authentication flows and session management
   - Verify token validation and expiration handling

### Unit Testing Strategy

**Component Testing:**
- React component testing with React Testing Library
- Redux store testing with mock actions and reducers
- API endpoint testing with supertest
- Database operation testing with test database instances

**Integration Testing:**
- End-to-end query execution flows
- Authentication and authorization workflows
- Export generation and download processes
- Schema introspection and metadata management

**Performance Testing:**
- Large dataset rendering with React Virtuoso
- Query execution performance benchmarks
- Memory usage monitoring during operations
- Rate limiting effectiveness validation

### Test Data Management

**Test Database Setup:**
- Separate test instances for System and Client databases
- Automated test data seeding and cleanup
- Schema migration testing
- Backup and restore testing

**Mock Data Generation:**
- Realistic user and role hierarchies
- Complex query structures and relationships
- Large datasets for performance testing
- Edge cases and boundary conditions

This comprehensive testing strategy ensures the Query Builder Platform maintains correctness, security, and performance across all operational scenarios.