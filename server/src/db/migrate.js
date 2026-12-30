import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';
import logger from '../config/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureDeletedAtColumn() {
  try {
    const [columns] = await pool.query(
      `SELECT COLUMN_NAME
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'notes'
         AND COLUMN_NAME = 'deleted_at'`,
    );

    if (columns.length === 0) {
      await pool.query(
        'ALTER TABLE notes ADD COLUMN deleted_at TIMESTAMP NULL DEFAULT NULL',
      );
      logger.info('Added deleted_at column to notes table');
    }
  } catch (err) {
    throw err;
  }
}

async function runMigrations() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = await fs.readFile(schemaPath, 'utf8');

    const statements = sql
      .split(';')
      .map((stmt) => stmt.trim())
      .filter((stmt) => stmt.length > 0);

    for (const statement of statements) {
      await pool.query(statement);
    }

    await ensureDeletedAtColumn();

    logger.info('Database migrations completed successfully');
  } catch (err) {
    logger.error({ err }, 'Database migration failed');
    process.exitCode = 1;
  } finally {
    try {
      await pool.end();
    } catch (closeErr) {
      logger.error({ err: closeErr }, 'Failed to close database pool');
    }
  }
}

runMigrations();
