import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, validateProductionEnv } from './config/env.js';
import { seedDatabase } from './seed/seedService.js';

async function startServer() {
  validateProductionEnv();
  await connectDB();
  await seedDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[Zenvora API] Listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[Zenvora API] ${signal} received. Closing server...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error('[Zenvora API] Startup failed:', error);
  process.exit(1);
});
