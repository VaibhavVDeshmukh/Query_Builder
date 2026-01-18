import { DatabaseManager, SystemDatabase, ClientDatabase } from './clients';

/**
 * Initialize database connections and perform health checks
 */
export async function initializeDatabases(): Promise<void> {
  console.log('🔄 Initializing database connections...');
  
  try {
    // Connect to both databases
    await DatabaseManager.connectAll();
    
    // Perform health checks
    const healthStatus = await DatabaseManager.healthCheckAll();
    
    if (!healthStatus.system) {
      throw new Error('System Database health check failed');
    }
    
    if (!healthStatus.client) {
      throw new Error('Client Database health check failed');
    }
    
    console.log('✅ All database connections initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

/**
 * Gracefully shutdown database connections
 */
export async function shutdownDatabases(): Promise<void> {
  console.log('🔄 Shutting down database connections...');
  
  try {
    await DatabaseManager.disconnectAll();
    console.log('✅ All database connections closed successfully');
  } catch (error) {
    console.error('❌ Error during database shutdown:', error);
    throw error;
  }
}

/**
 * Handle graceful shutdown on process termination
 */
export function setupGracefulShutdown(): void {
  const gracefulShutdown = async (signal: string) => {
    console.log(`\n🔄 Received ${signal}. Starting graceful shutdown...`);
    
    try {
      await shutdownDatabases();
      console.log('✅ Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      console.error('❌ Error during graceful shutdown:', error);
      process.exit(1);
    }
  };

  // Handle different termination signals
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2')); // nodemon restart
}