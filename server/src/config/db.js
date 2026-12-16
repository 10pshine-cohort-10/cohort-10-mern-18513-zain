import mysql from 'mysql2/promise';
import { env } from './env.js';
import logger from './logger.js';

const isLocalDev =
  env.nodeEnv === 'development' &&
  (env.db.host === 'localhost' || env.db.host === '127.0.0.1');

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  allowPublicKeyRetrieval: isLocalDev,
  waitForConnections: true,
  connectionLimit: 10,
});

export async function checkDbConnection() {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (err) {
    logger.error({ err }, 'Database connection check failed');
    return false;
  }
}
