// server/db/initDb.js
import { initializeDatabase, getDatabaseStatus } from '../config/db.js';

console.log('🚀 Initializing Friends Cafe MySQL Database...');

initializeDatabase()
  .then(async (success) => {
    if (success) {
      const status = await getDatabaseStatus();
      console.log('🎉 Database initialization successful!');
      console.log('📊 Table summary:', status.tables);
      process.exit(0);
    } else {
      console.error('❌ Database initialization failed. Check your MySQL server connection.');
      process.exit(1);
    }
  })
  .catch((err) => {
    console.error('💥 Fatal initialization error:', err);
    process.exit(1);
  });

