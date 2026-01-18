import { PrismaClient } from '@prisma/client';

// Test database utilities for cleanup and setup
export class TestDatabaseUtils {
  private systemPrisma: PrismaClient;
  private clientPrisma: PrismaClient;

  constructor() {
    this.systemPrisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.SYSTEM_DATABASE_URL,
        },
      },
    });

    this.clientPrisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.CLIENT_DATABASE_URL,
        },
      },
    });
  }

  async cleanupSystemDatabase() {
    // Clean up system database tables in correct order to respect foreign keys
    const tables = [
      'QueryLog',
      'Export',
      'SavedQuery',
      'Permission',
      'User',
      'Role',
      'QBRelationship',
      'QBColumn',
      'QBTable',
    ];

    for (const table of tables) {
      try {
        await this.systemPrisma.$executeRawUnsafe(`DELETE FROM "${table}"`);
      } catch (error) {
        // Table might not exist yet, ignore error
        console.debug(`Could not clean table ${table}:`, error);
      }
    }
  }

  async seedTestData() {
    // Seed minimal test data for system database
    try {
      // Create test role
      const testRole = await this.systemPrisma.role.create({
        data: {
          name: 'test_role',
          description: 'Test role for unit tests',
        },
      });

      // Create test user
      await this.systemPrisma.user.create({
        data: {
          email: 'test@example.com',
          password: 'hashed_password',
          firstName: 'Test',
          lastName: 'User',
          roleId: testRole.id,
        },
      });

      console.log('Test data seeded successfully');
    } catch (error) {
      console.error('Failed to seed test data:', error);
      throw error;
    }
  }

  async disconnect() {
    await this.systemPrisma.$disconnect();
    await this.clientPrisma.$disconnect();
  }

  getSystemPrisma() {
    return this.systemPrisma;
  }

  getClientPrisma() {
    return this.clientPrisma;
  }
}

// Global test database instance
export const testDb = new TestDatabaseUtils();
