// Database exports
export {
  SystemDatabase,
  ClientDatabase,
  DatabaseManager,
  systemDb,
  clientDb,
} from './clients';

// Type exports for generated clients
export type { 
  User,
  Role,
  Permission,
  SavedQuery,
  QueryLog,
  Export,
  QBTable,
  QBColumn,
  QBRelationship,
  PermissionAction,
  ExportFormat,
  RelationshipType,
} from '../generated/system-client';

export type {
  Customer,
  Product,
  Category,
  Order,
  OrderItem,
  Payment,
  Employee,
  Supplier,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../generated/client-client';