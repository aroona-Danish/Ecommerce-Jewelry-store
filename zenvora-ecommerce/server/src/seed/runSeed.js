import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedService.js';

async function run() {
  try {
    await connectDB();
    await seedDatabase({ force: true });
    console.log('[Seed] Database seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('[Seed] Failed:', error);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

run();
