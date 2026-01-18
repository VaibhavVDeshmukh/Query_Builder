export default async function globalSetup() {
  console.log('Setting up test environment...');

  try {
    // Check if Docker is available
    const isDockerAvailable = process.env.DOCKER_AVAILABLE === 'true';

    if (isDockerAvailable) {
      const { execSync } = await import('child_process');
      
      // Start test databases using Docker Compose
      console.log('Starting test databases...');
      execSync(
        'docker-compose --profile test up -d test-system-db test-client-db',
        {
          stdio: 'inherit',
          cwd: process.cwd(),
        }
      );

      // Wait for databases to be ready
      console.log('Waiting for databases to be ready...');
      await new Promise(resolve => setTimeout(resolve, 10000));
      
      // Run Prisma migrations for test databases
      console.log('Running database migrations...');
      process.env.SYSTEM_DATABASE_URL = "postgresql://qb_test_user:qb_test_password@localhost:5434/query_builder_system_test";
      process.env.CLIENT_DATABASE_URL = "postgresql://qb_test_user:qb_test_password@localhost:5435/query_builder_client_test";
      
      try {
        execSync('npx prisma db push --schema=./prisma/system-schema.prisma', {
          stdio: 'inherit',
          cwd: process.cwd(),
          env: { ...process.env, DATABASE_URL: process.env.SYSTEM_DATABASE_URL }
        });
        
        execSync('npx prisma db push --schema=./prisma/client-schema.prisma', {
          stdio: 'inherit', 
          cwd: process.cwd(),
          env: { ...process.env, DATABASE_URL: process.env.CLIENT_DATABASE_URL }
        });
      } catch (migrationError) {
        console.warn('Migration failed, continuing with existing schema:', migrationError);
      }
      
      console.log('Test databases are ready');
    } else {
      console.log('Docker not available - tests will run with mocked database connections');
      // Set environment variable to indicate mocked mode
      process.env.USE_MOCKED_DB = 'true';
    }
  } catch (error) {
    console.warn(
      'Failed to setup test databases, continuing with mocks:',
      error
    );
    process.env.USE_MOCKED_DB = 'true';
  }
}
