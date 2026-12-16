import 'dotenv/config';

function parsePort(rawValue, fallback, name) {
  const value = rawValue !== undefined && rawValue !== '' ? Number(rawValue) : fallback;

  if (!Number.isInteger(value) || value < 0 || value > 65535) {
    throw new Error(`Invalid ${name}: ${rawValue}`);
  }

  return value;
}

export const env = {
  port: parsePort(process.env.PORT, 4000, 'PORT'),
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parsePort(process.env.DB_PORT, 3306, 'DB_PORT'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'notes_app',
  },
};
