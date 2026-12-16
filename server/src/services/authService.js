import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
} from '../repositories/userRepository.js';

const SALT_ROUNDS = 10;

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function signupUser({ name, email, password }) {
  try {
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!cleanName || cleanName.length < 2) {
      throw new AppError('Name must be at least 2 characters long', 400);
    }

    if (!isValidEmail(cleanEmail)) {
      throw new AppError('Please provide a valid email address', 400);
    }

    if (typeof password !== 'string' || password.length < 6) {
      throw new AppError('Password must be at least 6 characters long', 400);
    }

    const existingUser = await findUserByEmail(cleanEmail);
    if (existingUser) {
      throw new AppError('An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await createUser({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
    });

    const token = signToken(user);
    return { user, token };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError('An account with this email already exists', 409);
    }
    throw err;
  }
}

export async function loginUser({ email, password }) {
  try {
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!cleanEmail || typeof password !== 'string' || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const userRecord = await findUserByEmail(cleanEmail);
    if (!userRecord) {
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      created_at: userRecord.created_at,
    };

    const token = signToken(user);
    return { user, token };
  } catch (err) {
    throw err;
  }
}

export async function getCurrentUser(userId) {
  try {
    const user = await findUserById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  } catch (err) {
    throw err;
  }
}
