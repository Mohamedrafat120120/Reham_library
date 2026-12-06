import app from './app.js';
import { connectDB, closeDB } from './config/database.js';
import { env } from './config/env.js';

let server;

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('[CRITICAL] Uncaught Exception:', err);
  process.exit(1);
});

async function startServer() {
  // 1. Connect to MongoDB (credentials always redacted from logs)
  console.log(`[Startup] Connecting to MongoDB (${env.mongodbUriRedacted})...`);
  await connectDB();

  // 2. Start HTTP Server
  server = app.listen(env.port, () => {
    console.log('========================================================');
    console.log(`🚀 Reham Bookstore Unified Backend started successfully!`);
    console.log(`📡 Environment:   ${env.nodeEnv}`);
    console.log(`🌐 Port:          ${env.port}`);
    console.log(`📖 Swagger Docs:  http://localhost:${env.port}/api/v1/docs`);
    console.log(`🩺 Health Check:  http://localhost:${env.port}/api/v1/health`);
    console.log(`🔒 Allowed CORS:  ${env.corsOrigins.join(', ')}`);
    console.log('========================================================');
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    console.error('[CRITICAL] Unhandled Rejection:', err);
    if (server) {
      server.close(async () => {
        await closeDB();
        process.exit(1);
      });
    } else {
      process.exit(1);
    }
  });

  // Handle graceful shutdowns (SIGTERM, SIGINT)
  const shutdown = async (signal) => {
    console.log(`\n[Shutdown] Received ${signal}. Closing server gracefully...`);
    if (server) {
      server.close(async () => {
        console.log('[Shutdown] Closed remaining HTTP connections.');
        await closeDB();
        console.log('[Shutdown] MongoDB connection closed.');
        process.exit(0);
      });
    } else {
      process.exit(0);
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer();
