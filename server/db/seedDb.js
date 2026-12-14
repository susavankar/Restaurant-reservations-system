// server/db/seedDb.js
import { initializeDatabase } from '../config/db.js';
import { mysqlStore } from '../data/mysqlStore.js';

console.log('🌱 Resetting and Seeding Friends Cafe MySQL Database...');

initializeDatabase()
  .then(async (success) => {
    if (success) {
      await mysqlStore.reset();
      console.log('✅ Database reset & re-seeded with sample data successfully!');
      process.exit(0);
    } else {
      console.error('❌ Failed to connect to MySQL for seeding.');
      process.exit(1);
    }
  })
  .catch((err) => {
    console.error('💥 Fatal seeding error:', err);
    process.exit(1);
  });

