import { pool } from '../config/db.js';

export async function findUserByEmail(email) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?',
      [email],
    );
    return rows[0] || null;
  } catch (err) {
    throw err;
  }
}

export async function findUserById(id) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = ?',
      [id],
    );
    return rows[0] || null;
  } catch (err) {
    throw err;
  }
}

export async function createUser({ name, email, passwordHash }) {
  try {
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash],
    );
    return findUserById(result.insertId);
  } catch (err) {
    throw err;
  }
}
