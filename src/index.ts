import { App } from './app';

/**
 * Application Entry Point
 * Initializes and starts the rate limiter service
 */

// Create and start the application
const app = new App();

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await app.shutdown();
});

process.on('SIGTERM', async () => {
  await app.shutdown();
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
app.start().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
