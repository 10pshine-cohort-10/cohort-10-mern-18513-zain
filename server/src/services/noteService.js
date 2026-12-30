import sanitizeHtml from 'sanitize-html';
import { AppError } from '../errors/AppError.js';
import {
  createNote,
  deleteNote,
  emptyTrash,
  findNoteByIdAndUserId,
  findNotesByUserId,
  findTrashedNotesByUserId,
  permanentlyDeleteNote,
  restoreNote,
  updateNote,
} from '../repositories/noteRepository.js';

const SANITIZE_OPTIONS = {
  allowedTags: [
    'p',
    'br',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'h1',
    'h2',
    'h3',
    'ul',
    'ol',
    'li',
    'blockquote',
    'code',
    'pre',
    'a',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
};

function parseNoteId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid note ID', 400);
  }
  return id;
}

function validateAndCleanNote({ title, content }) {
  const cleanTitle = typeof title === 'string' ? title.trim() : '';

  if (!cleanTitle) {
    throw new AppError('Note title is required', 400);
  }

  if (cleanTitle.length > 255) {
    throw new AppError('Note title must be 255 characters or less', 400);
  }

  if (typeof content !== 'string') {
    throw new AppError('Note content must be a string', 400);
  }

  const cleanContent = sanitizeHtml(content, SANITIZE_OPTIONS);
  return { title: cleanTitle, content: cleanContent };
}

export async function listUserNotes(userId) {
  try {
    return await findNotesByUserId(userId);
  } catch (err) {
    throw err;
  }
}

export async function listTrashedNotes(userId) {
  try {
    return await findTrashedNotesByUserId(userId);
  } catch (err) {
    throw err;
  }
}

export async function getUserNote(userId, rawId) {
  try {
    const id = parseNoteId(rawId);
    const note = await findNoteByIdAndUserId(id, userId);

    if (!note) {
      throw new AppError('Note not found', 404);
    }

    return note;
  } catch (err) {
    throw err;
  }
}

export async function createUserNote(userId, data) {
  try {
    const { title, content } = validateAndCleanNote(data);
    return await createNote({ userId, title, content });
  } catch (err) {
    throw err;
  }
}

export async function updateUserNote(userId, rawId, data) {
  try {
    const id = parseNoteId(rawId);
    const { title, content } = validateAndCleanNote(data);
    const updated = await updateNote({ id, userId, title, content });

    if (!updated) {
      throw new AppError('Note not found', 404);
    }

    return updated;
  } catch (err) {
    throw err;
  }
}

export async function deleteUserNote(userId, rawId) {
  try {
    const id = parseNoteId(rawId);
    const deleted = await deleteNote(id, userId);

    if (!deleted) {
      throw new AppError('Note not found', 404);
    }
  } catch (err) {
    throw err;
  }
}

export async function restoreUserNote(userId, rawId) {
  try {
    const id = parseNoteId(rawId);
    const restored = await restoreNote(id, userId);

    if (!restored) {
      throw new AppError('Note not found in trash', 404);
    }

    return restored;
  } catch (err) {
    throw err;
  }
}

export async function permanentlyDeleteUserNote(userId, rawId) {
  try {
    const id = parseNoteId(rawId);
    const removed = await permanentlyDeleteNote(id, userId);

    if (!removed) {
      throw new AppError('Note not found in trash', 404);
    }
  } catch (err) {
    throw err;
  }
}

export async function emptyUserTrash(userId) {
  try {
    return await emptyTrash(userId);
  } catch (err) {
    throw err;
  }
}
