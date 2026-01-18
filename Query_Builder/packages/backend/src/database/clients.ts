import { PrismaClient as SystemPrismaClient } from '../generated/system-client';
import { PrismaClient as ClientPrismaClient } from '../generated/client-client';

// System Database Client - for application metadata, users, roles, logs
export class SystemDatabase {
  private static instance: SystemPrismaClient | null = null;

  static getInstance(): SystemPrismaClient {
    if (!SystemDatabase.instance) {
      SystemDatabase.instance = new SystemPrismaClient({
        datasources: {
          db: {
            url: process.env.SYSTEM_DATABASE_URL,
          },
        },
        log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
      });
    }
    return SystemDatabase.instance;
  }

  static async connect(): Promise<void> {
    try {
      const client = SystemDatabase.getInstance();
      await client.$connect();
      console.log('✅ Connected to System Database');
    } catch (error) {
      console.error('❌ Failed to connect to System Database:', error);
      throw error;
    }
  }

  static async disconnect(): Promise<void> {
    if (SystemDatabase.instance) {
      await SystemDatabase.instance.$disconnect();
      SystemDatabase.instance = null;
      console.log('✅ Disconnected from System Database');
    }
  }

  static async healthCheck(): Promise<boolean> {
    try {
      const client = SystemDatabase.getInstance();
      await client.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      console.error('System Database health check failed:', error);
      return false;
    }
  }
}

// Client Database Client - for business data querying (read-only)
export class ClientDatabase {
  private static instance: ClientPrismaClient | null = null;

  static getInstance(): ClientPrismaClient {
    if (!ClientDatabase.instance) {
      ClientDatabase.instance = new ClientPrismaClient({
        datasources: {
          db: {
            url: process.env.CLIENT_DATABASE_URL,
          },
        },
        log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
      });
    }
    return ClientDatabase.instance;
  }

  static async connect(): Promise<void> {
    try {
      const client = ClientDatabase.getInstance();
      await client.$connect();
      console.log('✅ Connected to Client Database');
    } catch (error) {
      console.error('❌ Failed to connect to Client Database:', error);
      throw error;
    }
  }

  static async disconnect(): Promise<void> {
    if (ClientDatabase.instance) {
      await ClientDatabase.instance.$disconnect();
      ClientDatabase.instance = null;
      console.log('✅ Disconnected from Client Database');
    }
  }

  static async healthCheck(): Promise<boolean> {
    try {
      const client = ClientDatabase.getInstance();
      await client.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      console.error('Client Database health check failed:', error);
      return false;
    }
  }
}

// Database Manager - handles both connections
export class DatabaseManager {
  static async connectAll(): Promise<void> {
    await Promise.all([
      SystemDatabase.connect(),
      ClientDatabase.connect(),
    ]);
  }

  static async disconnectAll(): Promise<void> {
    await Promise.all([
      SystemDatabase.disconnect(),
      ClientDatabase.disconnect(),
    ]);
  }

  static async healthCheckAll(): Promise<{ system: boolean; client: boolean }> {
    const [systemHealth, clientHealth] = await Promise.all([
      SystemDatabase.healthCheck(),
      ClientDatabase.healthCheck(),
    ]);

    return {
      system: systemHealth,
      client: clientHealth,
    };
  }
}

// Export individual clients for direct use
export const systemDb = SystemDatabase.getInstance();
export const clientDb = ClientDatabase.getInstance();