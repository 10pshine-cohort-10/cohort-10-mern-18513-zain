import { env } from '../config/env.js';
import logger from '../config/logger.js';
import {
  getCurrentUser,
  loginUser,
  signupUser,
} from '../services/authService.js';

const COOKIE_NAME = 'token';
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: COOKIE_MAX_AGE_MS,
  };
}

export async function signup(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    const { user, token } = await signupUser({ name, email, password });

    const log = req.log || logger;
    log.info({ userId: user.id }, 'User signed up');

    res.cookie(COOKIE_NAME, token, getCookieOptions());
    return res.status(201).json({ user });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const { user, token } = await loginUser({ email, password });

    const log = req.log || logger;
    log.info({ userId: user.id }, 'User logged in');

    res.cookie(COOKIE_NAME, token, getCookieOptions());
    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
}

export function logout(req, res) {
  const log = req.log || logger;
  log.info({ userId: req.user?.id }, 'User logged out');

  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
  });

  return res.status(200).json({ message: 'Logged out successfully' });
}

export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user.id);
    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
}
