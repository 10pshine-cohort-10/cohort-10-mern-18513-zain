import { Router } from 'express';
import {
  createNote,
  deleteNote,
  emptyTrash,
  getNote,
  listNotes,
  listTrash,
  permanentDeleteNote,
  restoreNote,
  updateNote,
} from '../controllers/noteController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listNotes);
router.get('/trash', listTrash);
router.delete('/trash', emptyTrash);
router.get('/:id', getNote);
router.post('/', createNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);
router.post('/:id/restore', restoreNote);
router.delete('/:id/permanent', permanentDeleteNote);

export default router;
