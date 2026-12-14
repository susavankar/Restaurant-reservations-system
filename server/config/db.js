// server/config/db.js
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  INITIAL_CUSTOMERS,
  INITIAL_STAFF,
  INITIAL_TABLES,
  INITIAL_RESERVATIONS,
  INITIAL_WAITLIST,
  INITIAL_MENU
} from '../data/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
  database: process.env.DB_NAME || 'friends_cafe_db',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000
};

let pool = null;
let isConnected = false;
let lastError = null;
let retryTimer = null;

// Table creation DDL statements
const TABLE_DEFINITIONS = [
  {
    name: 'customers',
    ddl: `
      CREATE TABLE IF NOT EXISTS \`customers\` (
        \`id\` VARCHAR(50) NOT NULL PRIMARY KEY,
        \`name\` VARCHAR(100) NOT NULL,
        \`email\` VARCHAR(150) NOT NULL UNIQUE,
        \`password\` VARCHAR(255) NOT NULL,
        \`phone\` VARCHAR(50) DEFAULT '',
        \`notes\` TEXT DEFAULT NULL,
        \`createdAt\` DATETIME DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_cust_email\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `
  },
  {
    name: 'staff',
    ddl: `
      CREATE TABLE IF NOT EXISTS \`staff\` (
        \`id\` VARCHAR(50) NOT NULL PRIMARY KEY,
        \`name\` VARCHAR(100) NOT NULL,
        \`email\` VARCHAR(150) NOT NULL UNIQUE,
        \`password\` VARCHAR(255) NOT NULL,
        \`role\` VARCHAR(50) NOT NULL DEFAULT 'Host',
        \`createdAt\` DATETIME DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_staff_email\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `
  },
  {
    name: 'restaurant_tables',
    ddl: `
      CREATE TABLE IF NOT EXISTS \`restaurant_tables\` (
        \`id\` VARCHAR(50) NOT NULL PRIMARY KEY,
        \`number\` VARCHAR(50) NOT NULL UNIQUE,
        \`section\` VARCHAR(50) NOT NULL DEFAULT 'Main Dining',
        \`capacity\` INT NOT NULL DEFAULT 4,
        \`status\` VARCHAR(50) NOT NULL DEFAULT 'Available',
        \`currentReservationId\` VARCHAR(50) DEFAULT NULL,
        \`updatedAt\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_table_section\` (\`section\`),
        INDEX \`idx_table_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `
  },
  {
    name: 'reservations',
    ddl: `
      CREATE TABLE IF NOT EXISTS \`reservations\` (
        \`id\` VARCHAR(50) NOT NULL PRIMARY KEY,
        \`customerId\` VARCHAR(50) DEFAULT NULL,
        \`customerName\` VARCHAR(100) NOT NULL,
        \`customerEmail\` VARCHAR(150) DEFAULT '',
        \`customerPhone\` VARCHAR(50) NOT NULL,
        \`date\` VARCHAR(20) NOT NULL,
        \`time\` VARCHAR(20) NOT NULL,
        \`guests\` INT NOT NULL DEFAULT 2,
        \`seatingPreference\` VARCHAR(100) NOT NULL DEFAULT 'Main Dining (Indoor)',
        \`specialRequests\` TEXT DEFAULT NULL,
        \`status\` VARCHAR(50) NOT NULL DEFAULT 'Confirmed',
        \`tableNumber\` VARCHAR(50) NOT NULL DEFAULT 'Unassigned',
        \`staffNotes\` TEXT DEFAULT NULL,
        \`preOrderedItems\` TEXT DEFAULT NULL,
        \`createdAt\` DATETIME DEFAULT CURRENT_TIMESTAMP,
        \`updatedAt\` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_res_date\` (\`date\`),
        INDEX \`idx_res_status\` (\`status\`),
        INDEX \`idx_res_customer\` (\`customerId\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `
  },
  {
    name: 'waitlist',
    ddl: `
      CREATE TABLE IF NOT EXISTS \`waitlist\` (
        \`id\` VARCHAR(50) NOT NULL PRIMARY KEY,
        \`guestName\` VARCHAR(100) NOT NULL,
        \`phone\` VARCHAR(50) NOT NULL,
        \`partySize\` INT NOT NULL DEFAULT 2,
        \`seatingPreference\` VARCHAR(100) NOT NULL DEFAULT 'Any Available',
        \`estimatedWaitMinutes\` INT NOT NULL DEFAULT 15,
        \`status\` VARCHAR(50) NOT NULL DEFAULT 'Waiting',
        \`seatedAtTable\` VARCHAR(50) DEFAULT NULL,
        \`notes\` TEXT DEFAULT NULL,
        \`addedAt\` VARCHAR(20) DEFAULT NULL,
        \`timestamp\` DATETIME DEFAULT CURRENT_TIMESTAMP,
        INDEX \`idx_wait_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `
  },
  {
    name: 'menu_items',
    ddl: `
      CREATE TABLE IF NOT EXISTS \`menu_items\` (
        \`id\` VARCHAR(50) NOT NULL PRIMARY KEY,
        \`category\` VARCHAR(50) NOT NULL DEFAULT 'Mains',
        \`name\` VARCHAR(150) NOT NULL,
        \`price\` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        \`description\` TEXT DEFAULT NULL,
        \`dietary\` TEXT DEFAULT NULL,
        \`isSpecial\` TINYINT(1) NOT NULL DEFAULT 0,
        \`calories\` VARCHAR(50) DEFAULT NULL,
        INDEX \`idx_menu_cat\` (\`category\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `
  }
];

/**
 * Seed initial data into MySQL if tables are empty
 */
async function autoSeedDatabase(dbPool) {
  try {
    // 1. Customers
    const [custRows] = await dbPool.query('SELECT COUNT(*) as count FROM customers');
    if (custRows[0].count === 0) {
      console.log('🌱 Seeding initial MySQL customers...');
      for (const c of INITIAL_CUSTOMERS) {
        await dbPool.query(
          `INSERT INTO customers (id, name, email, password, phone, notes) VALUES (?, ?, ?, ?, ?, ?)`,
          [c.id, c.name, c.email, c.password, c.phone || '', c.notes || '']
        );
      }
    }

    // 2. Staff
    const [staffRows] = await dbPool.query('SELECT COUNT(*) as count FROM staff');
    if (staffRows[0].count === 0) {
      console.log('🌱 Seeding initial MySQL staff accounts...');
      for (const s of INITIAL_STAFF) {
        await dbPool.query(
          `INSERT INTO staff (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`,
          [s.id, s.name, s.email, s.password, s.role || 'Host']
        );
      }
    }

    // 3. Tables
    const [tableRows] = await dbPool.query('SELECT COUNT(*) as count FROM restaurant_tables');
    if (tableRows[0].count === 0) {
      console.log('🌱 Seeding initial MySQL floor plan tables...');
      for (const t of INITIAL_TABLES) {
        await dbPool.query(
          `INSERT INTO restaurant_tables (id, number, section, capacity, status, currentReservationId) VALUES (?, ?, ?, ?, ?, ?)`,
          [t.id, t.number, t.section, t.capacity, t.status, t.currentReservationId || null]
        );
      }
    }

    // 4. Reservations
    const [resRows] = await dbPool.query('SELECT COUNT(*) as count FROM reservations');
    if (resRows[0].count === 0) {
      console.log('🌱 Seeding initial MySQL reservations...');
      for (const r of INITIAL_RESERVATIONS) {
        await dbPool.query(
          `INSERT INTO reservations (id, customerId, customerName, customerEmail, customerPhone, date, time, guests, seatingPreference, specialRequests, status, tableNumber, staffNotes, preOrderedItems)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            r.id,
            r.customerId || null,
            r.customerName,
            r.customerEmail || '',
            r.customerPhone || '',
            r.date,
            r.time,
            r.guests,
            r.seatingPreference,
            r.specialRequests || '',
            r.status,
            r.tableNumber || 'Unassigned',
            r.staffNotes || '',
            JSON.stringify(r.preOrderedItems || [])
          ]
        );
      }
    }

    // 5. Waitlist
    const [waitRows] = await dbPool.query('SELECT COUNT(*) as count FROM waitlist');
    if (waitRows[0].count === 0) {
      console.log('🌱 Seeding initial MySQL waitlist queue...');
      for (const w of INITIAL_WAITLIST) {
        await dbPool.query(
          `INSERT INTO waitlist (id, guestName, phone, partySize, seatingPreference, estimatedWaitMinutes, status, notes, addedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            w.id,
            w.guestName,
            w.phone,
            w.partySize,
            w.seatingPreference,
            w.estimatedWaitMinutes,
            w.status,
            w.notes || '',
            w.addedAt || ''
          ]
        );
      }
    }

    // 6. Menu Items
    const [menuRows] = await dbPool.query('SELECT COUNT(*) as count FROM menu_items');
    if (menuRows[0].count === 0) {
      console.log('🌱 Seeding initial MySQL menu items...');
      for (const m of INITIAL_MENU) {
        await dbPool.query(
          `INSERT INTO menu_items (id, category, name, price, description, dietary, isSpecial, calories)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            m.id,
            m.category,
            m.name,
            m.price,
            m.description || '',
            JSON.stringify(m.dietary || []),
            m.isSpecial ? 1 : 0,
            m.calories || ''
          ]
        );
      }
    }

    console.log('✅ Initial database seed check completed.');
  } catch (err) {
    console.error('⚠️  Error during auto-seeding MySQL tables:', err.message);
  }
}

/**
 * Initializes database: creates database if missing, establishes pool,
 * creates tables, and auto-seeds initial data.
 */
export async function initializeDatabase() {
  try {
    // Step 1: Connect to server without database selected to ensure DB exists
    const serverConn = await mysql.createConnection({
      host: DB_CONFIG.host,
      port: DB_CONFIG.port,
      user: DB_CONFIG.user,
      password: DB_CONFIG.password
    });

    await serverConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
    await serverConn.end();

    // Step 2: Establish connection pool to the database
    if (pool) {
      await pool.end().catch(() => {});
    }
    pool = mysql.createPool(DB_CONFIG);

    // Verify pool connection
    const conn = await pool.getConnection();
    conn.release();

    // Step 3: Run table migrations
    for (const table of TABLE_DEFINITIONS) {
      await pool.query(table.ddl);
    }

    // Step 4: Auto-seed initial data if tables are empty
    await autoSeedDatabase(pool);

    isConnected = true;
    lastError = null;

    console.log(`\n  🐬  ======================================================`);
    console.log(`  🐬  MYSQL DATABASE CONNECTED LIVE: ${DB_CONFIG.database}`);
    console.log(`  🐬  Host: ${DB_CONFIG.host}:${DB_CONFIG.port} | User: ${DB_CONFIG.user}`);
    console.log(`  🐬  All 6 tables verified & synchronized.`);
    console.log(`  🐬  ======================================================\n`);

    if (retryTimer) {
      clearInterval(retryTimer);
      retryTimer = null;
    }

    return true;
  } catch (err) {
    isConnected = false;
    lastError = err.message;
    pool = null;

    console.log(`\n  ⚠️  ======================================================`);
    console.log(`  ⚠️  MYSQL DATABASE NOTICE`);
    console.log(`  ⚠️  ======================================================`);
    console.log(`  ⚠️  Could not connect to MySQL server at ${DB_CONFIG.host}:${DB_CONFIG.port}`);
    console.log(`  ⚠️  Reason: ${err.message}`);
    console.log(`  💡  To activate MySQL:`);
    console.log(`      1. Start your MySQL service (e.g. XAMPP, WAMP, Laragon, or Windows MySQL)`);
    console.log(`      2. Verify credentials in .env file (DB_USER, DB_PASSWORD, DB_PORT)`);
    console.log(`      3. Run 'npm run db:init'`);
    console.log(`  🔄  Local JSON store is active as graceful fallback.`);
    console.log(`  🔄  Auto-reconnect will try again in background...`);
    console.log(`  ⚠️  ======================================================\n`);

    // Setup background retry if not already active
    if (!retryTimer) {
      retryTimer = setInterval(() => {
        initializeDatabase().catch(() => {});
      }, 30000);
    }

    return false;
  }
}

/**
 * Execute a query with parameters
 */
export async function query(sql, params = []) {
  if (!isConnected || !pool) {
    throw new Error('MySQL is not currently connected');
  }
  return pool.query(sql, params);
}

/**
 * Check if MySQL is currently connected
 */
export function isMysqlConnected() {
  return isConnected && pool !== null;
}

/**
 * Get current database status summary
 */
export async function getDatabaseStatus() {
  if (!isConnected || !pool) {
    return {
      connected: false,
      engine: 'MySQL',
      host: DB_CONFIG.host,
      port: DB_CONFIG.port,
      database: DB_CONFIG.database,
      user: DB_CONFIG.user,
      error: lastError || 'Disconnected',
      fallback: 'Local JSON Store Active'
    };
  }

  try {
    const [[{ custCount }]] = await pool.query('SELECT COUNT(*) as custCount FROM customers');
    const [[{ staffCount }]] = await pool.query('SELECT COUNT(*) as staffCount FROM staff');
    const [[{ resCount }]] = await pool.query('SELECT COUNT(*) as resCount FROM reservations');
    const [[{ tableCount }]] = await pool.query('SELECT COUNT(*) as tableCount FROM restaurant_tables');
    const [[{ waitCount }]] = await pool.query('SELECT COUNT(*) as waitCount FROM waitlist');
    const [[{ menuCount }]] = await pool.query('SELECT COUNT(*) as menuCount FROM menu_items');

    return {
      connected: true,
      engine: 'MySQL',
      host: DB_CONFIG.host,
      port: DB_CONFIG.port,
      database: DB_CONFIG.database,
      user: DB_CONFIG.user,
      tables: {
        customers: custCount,
        staff: staffCount,
        reservations: resCount,
        restaurant_tables: tableCount,
        waitlist: waitCount,
        menu_items: menuCount
      }
    };
  } catch (err) {
    return {
      connected: false,
      engine: 'MySQL',
      error: err.message
    };
  }
}

export { pool, DB_CONFIG, autoSeedDatabase };

