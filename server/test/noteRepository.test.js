import { expect } from 'chai';
import sinon from 'sinon';
import { pool } from '../src/config/db.js';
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
} from '../src/repositories/noteRepository.js';

describe('noteRepository', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('findNotesByUserId returns all notes for a user', async () => {
    try {
      const rows = [{ id: 1, user_id: 2, title: 'Todo', content: '<p>Hi</p>' }];
      sinon.stub(pool, 'query').resolves([rows]);

      const result = await findNotesByUserId(2);

      expect(result).to.deep.equal(rows);
    } catch (err) {
      throw err;
    }
  });

  it('findNoteByIdAndUserId returns null when note is not owned by user', async () => {
    try {
      sinon.stub(pool, 'query').resolves([[]]);

      const result = await findNoteByIdAndUserId(10, 2);

      expect(result).to.be.null;
    } catch (err) {
      throw err;
    }
  });

  it('createNote inserts and returns the created note', async () => {
    try {
      const note = { id: 5, user_id: 2, title: 'New', content: '<p>Body</p>' };
      const queryStub = sinon.stub(pool, 'query');
      queryStub.onFirstCall().resolves([{ insertId: 5 }]);
      queryStub.onSecondCall().resolves([[note]]);

      const result = await createNote({
        userId: 2,
        title: 'New',
        content: '<p>Body</p>',
      });

      expect(result).to.deep.equal(note);
    } catch (err) {
      throw err;
    }
  });

  it('updateNote returns null when no rows are affected', async () => {
    try {
      sinon.stub(pool, 'query').resolves([{ affectedRows: 0 }]);

      const result = await updateNote({
        id: 99,
        userId: 2,
        title: 'Updated',
        content: '<p>Text</p>',
      });

      expect(result).to.be.null;
    } catch (err) {
      throw err;
    }
  });

  it('deleteNote returns true when a row is moved to trash', async () => {
    try {
      sinon.stub(pool, 'query').resolves([{ affectedRows: 1 }]);

      const result = await deleteNote(5, 2);

      expect(result).to.be.true;
    } catch (err) {
      throw err;
    }
  });

  it('findTrashedNotesByUserId returns trashed notes for a user', async () => {
    try {
      const rows = [
        { id: 3, user_id: 2, title: 'Old', content: '<p>Bye</p>', deleted_at: '2026-12-20' },
      ];
      sinon.stub(pool, 'query').resolves([rows]);

      const result = await findTrashedNotesByUserId(2);

      expect(result).to.deep.equal(rows);
    } catch (err) {
      throw err;
    }
  });

  it('restoreNote returns the restored note when affectedRows > 0', async () => {
    try {
      const note = { id: 3, user_id: 2, title: 'Old', content: '<p>Back</p>' };
      const queryStub = sinon.stub(pool, 'query');
      queryStub.onFirstCall().resolves([{ affectedRows: 1 }]);
      queryStub.onSecondCall().resolves([[note]]);

      const result = await restoreNote(3, 2);

      expect(result).to.deep.equal(note);
    } catch (err) {
      throw err;
    }
  });

  it('permanentlyDeleteNote returns true when a trashed note is removed', async () => {
    try {
      sinon.stub(pool, 'query').resolves([{ affectedRows: 1 }]);

      const result = await permanentlyDeleteNote(3, 2);

      expect(result).to.be.true;
    } catch (err) {
      throw err;
    }
  });

  it('emptyTrash returns the number of removed notes', async () => {
    try {
      sinon.stub(pool, 'query').resolves([{ affectedRows: 4 }]);

      const count = await emptyTrash(2);

      expect(count).to.equal(4);
    } catch (err) {
      throw err;
    }
  });
});
