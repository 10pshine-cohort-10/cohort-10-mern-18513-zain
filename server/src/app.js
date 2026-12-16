import express from 'express';
import { pinoHttp } from 'pino-http';
import { checkDbConnection } from './config/db.js';
import logger from './config/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';

const app = express();

app.use(pinoHttp({ logger }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/health/db', async (_req, res) => {
  try {
    const isConnected = await checkDbConnection();

    if (!isConnected) {
      return res.status(503).json({ status: 'error', db: 'disconnected' });
    }

    return res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (err) {
    logger.error({ err }, 'Unexpected error in /health/db');
    return res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

app.use(notFound);
app.use(errorHandler);

export default app;

