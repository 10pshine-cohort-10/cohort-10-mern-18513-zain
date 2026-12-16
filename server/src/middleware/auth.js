import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';

export function requireAuth(req, _res, next) {
  let token = req.cookies?.token;

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.slice(7);
  }

  if (!token) {
    return next(new AppError('Authentication required', 401));
  }

  try {
    const decoded = jwt.verify(token, env.jwt.secret);
    req.user = { id: decoded.id, email: decoded.email };
    return next();
  } catch {
    return next(new AppError('Invalid or expired token', 401));
  }
}
