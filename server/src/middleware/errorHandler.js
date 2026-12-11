import { env } from '../config/env.js';
import logger from '../config/logger.js';

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const log = req.log || logger;

  const isBadJson = err instanceof SyntaxError && err.status === 400 && 'body' in err;
  const statusCode = isBadJson ? 400 : err.statusCode || 500;

  let message = isBadJson ? 'Invalid JSON payload' : err.message || 'Internal server error';

  if (statusCode >= 500 && env.nodeEnv === 'production') {
    message = 'Internal server error';
  }

  if (statusCode >= 500) {
    log.error({ err, statusCode }, 'Server error');
  } else {
    log.warn({ err, statusCode }, 'Client error');
  }

  return res.status(statusCode).json({ error: message });
}
