import { pool } from '../config/db.js';

export async function findNotesByUserId(userId) {
  try {
    const [rows] = await pool.query(
      'SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC',
      [userId],
    );
    return rows;
  } catch (err) {
    throw err;
  }
}

export async function findNoteByIdAndUserId(id, userId) {
  try {
    const [rows] = await pool.query(
      'SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE id = ? AND user_id = ?',
      [id, userId],
    );
    return rows[0] || null;
  } catch (err) {
    throw err;
  }
}

export async function createNote({ userId, title, content }) {
  try {
    const [result] = await pool.query(
      'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
      [userId, title, content],
    );
    return findNoteByIdAndUserId(result.insertId, userId);
  } catch (err) {
    throw err;
  }
}

export async function updateNote({ id, userId, title, content }) {
  try {
    const [result] = await pool.query(
      'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?',
      [title, content, id, userId],
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return findNoteByIdAndUserId(id, userId);
  } catch (err) {
    throw err;
  }
}

export async function deleteNote(id, userId) {
  try {
    const [result] = await pool.query(
      'DELETE FROM notes WHERE id = ? AND user_id = ?',
      [id, userId],
    );
    return result.affectedRows > 0;
  } catch (err) {
    throw err;
  }
}
