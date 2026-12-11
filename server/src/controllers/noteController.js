import logger from '../config/logger.js';
import {
  createUserNote,
  deleteUserNote,
  getUserNote,
  listUserNotes,
  updateUserNote,
} from '../services/noteService.js';

export async function listNotes(req, res, next) {
  try {
    const notes = await listUserNotes(req.user.id);
    return res.status(200).json({ notes });
  } catch (err) {
    return next(err);
  }
}

export async function getNote(req, res, next) {
  try {
    const note = await getUserNote(req.user.id, req.params.id);
    return res.status(200).json({ note });
  } catch (err) {
    return next(err);
  }
}

export async function createNote(req, res, next) {
  try {
    const { title, content = '' } = req.body || {};
    const note = await createUserNote(req.user.id, { title, content });

    const log = req.log || logger;
    log.info({ userId: req.user.id, noteId: note.id }, 'Note created');

    return res.status(201).json({ note });
  } catch (err) {
    return next(err);
  }
}

export async function updateNote(req, res, next) {
  try {
    const { title, content = '' } = req.body || {};
    const note = await updateUserNote(req.user.id, req.params.id, {
      title,
      content,
    });

    const log = req.log || logger;
    log.info({ userId: req.user.id, noteId: note.id }, 'Note updated');

    return res.status(200).json({ note });
  } catch (err) {
    return next(err);
  }
}

export async function deleteNote(req, res, next) {
  try {
    await deleteUserNote(req.user.id, req.params.id);

    const log = req.log || logger;
    log.info({ userId: req.user.id, noteId: Number(req.params.id) }, 'Note deleted');

    return res.status(200).json({ message: 'Note deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
