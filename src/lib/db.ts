import Database from 'better-sqlite3';
import path from 'path';
import mysql from 'mysql2/promise';

// SQL Engine Configuration
// Automatically switch to mysql if DB_HOST is present, else use sqlite
const SQL_MODE = process.env.DB_HOST ? 'mysql' : 'sqlite';

let sqliteDb: any;
let mysqlPool: any;

// Credentials provided by user
const MYSQL_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Chandra@2004',
  database: process.env.DB_NAME || 'solar_portal',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 5000 // 5 second timeout
};

let activeEngine: 'sqlite' | 'mysql' = 'sqlite';

if (SQL_MODE === 'mysql') {
  try {
    mysqlPool = mysql.createPool(MYSQL_CONFIG);
    activeEngine = 'mysql';
    console.log('MySQL Pool created. Attemping connection...');
  } catch (err) {
    console.error('Failed to initialize MySQL pool, falling back to SQLite:', err);
    activeEngine = 'sqlite';
    sqliteDb = new Database('solar_portal.db');
  }
} else {
  sqliteDb = new Database('solar_portal.db');
  activeEngine = 'sqlite';
}

/**
 * Generic query function that works for both SQLite and MySQL
 */
export async function query(sql: string, params: any[] = []) {
  if (activeEngine === 'mysql') {
    try {
      const [rows]: any = await mysqlPool.execute(sql, params);
      return rows;
    } catch (err: any) {
      console.warn(`MySQL Query failed (${err.code}). Falling back to SQLite for this request.`);
      // If mysql fails once, we don't permanently switch, but we could.
      // For now, let's try the sqlite backup if it exists
      if (sqliteDb) {
        const stmt = sqliteDb.prepare(sql.replace(/\?/g, '?')); // sqlite uses same ? syntax
        return sql.trim().toUpperCase().startsWith('SELECT') ? stmt.all(...params) : stmt.run(...params);
      }
      throw err;
    }
  } else {
    const stmt = sqliteDb.prepare(sql);
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      return stmt.all(...params);
    } else {
      const info = stmt.run(...params);
      return { insertId: info.lastInsertRowid, affectedRows: info.changes };
    }
  }
}

/**
 * Generic fetch single row
 */
export async function queryOne(sql: string, params: any[] = []) {
  const rows = await query(sql, params);
  return Array.isArray(rows) ? rows[0] : rows;
}

// Initialize database schema
const getSchema = (engine: 'sqlite' | 'mysql') => `
    CREATE TABLE IF NOT EXISTS leads (
      id ${engine === 'mysql' ? 'INT AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      location TEXT,
      status TEXT,
      source TEXT,
      budget TEXT,
      area TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inventory (
      id ${engine === 'mysql' ? 'INT AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
      item_name TEXT NOT NULL,
      category TEXT,
      quantity INTEGER DEFAULT 0,
      min_stock INTEGER DEFAULT 5,
      unit TEXT DEFAULT 'pcs',
      price REAL,
      last_updated DATETIME DEFAULT ${engine === 'mysql' ? 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' : 'CURRENT_TIMESTAMP'}
    );

    CREATE TABLE IF NOT EXISTS projects (
      id ${engine === 'mysql' ? 'INT AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
      title TEXT NOT NULL,
      customer_name TEXT,
      capacity TEXT,
      status TEXT DEFAULT 'Planning',
      progress INTEGER DEFAULT 0,
      start_date DATE,
      end_date DATE,
      assigned_to TEXT,
      lead_id INTEGER
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id ${engine === 'mysql' ? 'INT AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
      customer_name TEXT NOT NULL,
      amount REAL NOT NULL,
      status TEXT DEFAULT 'Pending',
      due_date DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      project_id INTEGER
    );
  `;

export async function initDb() {
  try {
    if (activeEngine === 'mysql') {
      if (MYSQL_CONFIG.host === 'localhost' || MYSQL_CONFIG.host === '127.0.0.1') {
        console.warn('⚠️ WARNING: DB_HOST is set to "localhost". In this cloud environment, "localhost" refers to the cloud container, NOT your personal computer. It cannot reach your local MySQL server!');
      }
      // Test connection quickly
      await mysqlPool.query('SELECT 1');
      console.log('✅ Connected to MySQL successfully at ' + MYSQL_CONFIG.host);
      
      const schema = getSchema('mysql');
      const statements = schema.split(';').filter(s => s.trim());
      for (const s of statements) {
        await mysqlPool.execute(s);
      }
    } else {
      if (!sqliteDb) sqliteDb = new Database('solar_portal.db');
      sqliteDb.exec(getSchema('sqlite'));
    }
  } catch (err) {
    console.error('Database connection test failed. Reverting to LOCAL SQLite mode.');
    activeEngine = 'sqlite';
    if (!sqliteDb) sqliteDb = new Database('solar_portal.db');
    sqliteDb.exec(getSchema('sqlite'));
  }

  // Seed data logic
  if (activeEngine === 'sqlite') {
    const leadCount = sqliteDb.prepare('SELECT count(*) as count FROM leads').get().count;
    if (leadCount === 0) {
       sqliteDb.prepare('INSERT INTO leads (name, email, phone, location, status, source, budget, area) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run('Rajana Jaya Chandra', 'jaya.chandra@student.manavrachna.edu', '9182185589', '23-49 Peenaripalem, Narsipatnam, Visakhapatnam, AP', 'New', 'ID Card Import', '3-5 Lakhs', '1200');
    }
  }
}

export default { query, queryOne, initDb };
