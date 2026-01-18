// Mock implementation for database clients used in tests
export const mockSystemDb = {
  user: {
    create: jest.fn().mockImplementation((data) => Promise.resolve({
      id: `test-user-${data.data.email}`,
      email: data.data.email,
      firstName: data.data.firstName,
      lastName: data.data.lastName,
      roleId: data.data.roleId,
      role: { id: data.data.roleId, name: 'test_user' },
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data.data,
    })),
    findUnique: jest.fn().mockResolvedValue(null),
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  role: {
    create: jest.fn().mockImplementation((data) => Promise.resolve({
      id: `test-role-${data.data.name}`,
      name: data.data.name,
      description: data.data.description,
      createdAt: new Date(),
      ...data.data,
    })),
    findUnique: jest.fn().mockResolvedValue(null),
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  permission: {
    create: jest.fn(),
    createMany: jest.fn().mockResolvedValue({ count: 3 }),
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  savedQuery: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  queryLog: {
    create: jest.fn().mockResolvedValue({
      id: 'test-log-id',
      userId: 'test-user-id',
      queryJson: {},
      executionTime: 0,
      rowCount: 0,
      success: false,
      errorMessage: 'SECURITY violation logged',
      createdAt: new Date(),
    }),
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
    count: jest.fn().mockResolvedValue(0),
  },
  export: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  qBTable: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  qBColumn: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  qBRelationship: {
    create: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
  },
  $connect: jest.fn().mockResolvedValue(undefined),
  $disconnect: jest.fn().mockResolvedValue(undefined),
  $queryRaw: jest.fn(),
  $executeRaw: jest.fn(),
};

export const mockClientDb = {
  $connect: jest.fn().mockResolvedValue(undefined),
  $disconnect: jest.fn().mockResolvedValue(undefined),
  $queryRaw: jest.fn().mockImplementation((query) => {
    // Mock different queries based on the SQL content
    const queryStr = query.strings ? query.strings.join('') : '';
    
    if (queryStr.includes('information_schema.tables')) {
      // Mock table discovery query
      return Promise.resolve([
        {
          table_name: 'customers',
          table_schema: 'public',
          table_type: 'BASE TABLE'
        },
        {
          table_name: 'products',
          table_schema: 'public',
          table_type: 'BASE TABLE'
        },
        {
          table_name: 'orders',
          table_schema: 'public',
          table_type: 'BASE TABLE'
        }
      ]);
    } else if (queryStr.includes('information_schema.columns')) {
      // Mock column discovery query
      return Promise.resolve([
        {
          column_name: 'id',
          data_type: 'integer',
          is_nullable: 'NO',
          column_default: 'nextval(\'customers_id_seq\'::regclass)'
        },
        {
          column_name: 'name',
          data_type: 'character varying',
          is_nullable: 'NO',
          column_default: null
        },
        {
          column_name: 'email',
          data_type: 'character varying',
          is_nullable: 'YES',
          column_default: null
        }
      ]);
    } else if (queryStr.includes('information_schema.table_constraints')) {
      // Mock constraint discovery query
      return Promise.resolve([
        {
          constraint_name: 'customers_pkey',
          constraint_type: 'PRIMARY KEY',
          table_name: 'customers',
          column_name: 'id'
        }
      ]);
    }
    
    // Default empty array for unknown queries
    return Promise.resolve([]);
  }),
  $executeRaw: jest.fn(),
};

// Mock the database classes
export const SystemDatabase = {
  getInstance: jest.fn(() => mockSystemDb),
  connect: jest.fn().mockResolvedValue(undefined),
  disconnect: jest.fn().mockResolvedValue(undefined),
  healthCheck: jest.fn().mockResolvedValue(true),
};

export const ClientDatabase = {
  getInstance: jest.fn(() => mockClientDb),
  connect: jest.fn().mockResolvedValue(undefined),
  disconnect: jest.fn().mockResolvedValue(undefined),
  healthCheck: jest.fn().mockResolvedValue(true),
};

export const DatabaseManager = {
  connectAll: jest.fn().mockResolvedValue(undefined),
  disconnectAll: jest.fn().mockResolvedValue(undefined),
  healthCheckAll: jest.fn().mockResolvedValue({ system: true, client: true }),
};

// Export the mock instances
export const systemDb = mockSystemDb;
export const clientDb = mockClientDb;