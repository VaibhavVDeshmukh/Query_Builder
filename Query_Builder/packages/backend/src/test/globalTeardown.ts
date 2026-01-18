export default async function globalTeardown() {
  console.log('Cleaning up test environment...');

  try {
    // Check if Docker is available
    const isDockerAvailable = process.env.DOCKER_AVAILABLE === 'true';

    if (isDockerAvailable) {
      const { execSync } = await import('child_process');
      // Stop and remove test databases
      execSync('docker-compose --profile test down -v', {
        stdio: 'inherit',
        cwd: process.cwd(),
      });
      console.log('Test databases cleaned up');
    } else {
      console.log('Docker not available - skipping database cleanup');
    }
  } catch (error) {
    console.warn('Failed to cleanup test databases:', error);
    // Don't throw error in teardown to avoid masking test failures
  }
}
