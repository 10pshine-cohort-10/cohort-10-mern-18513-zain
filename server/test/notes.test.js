import { expect } from 'chai';
import sinon from 'sinon';
import { pool } from '../src/config/db.js';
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
} from '../src/controllers/noteController.js';
import { createUserNote, getUserNote } from '../src/services/noteService.js';

function createMockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

describe('Notes Service & Controller', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('noteService', () => {
    it('strips unsafe script tags from rich-text content', async () => {
      try {
        const queryStub = sinon.stub(pool, 'query');
        queryStub.onCall(0).resolves([{ insertId: 1 }]);
        queryStub.onCall(1).resolves([
          [
            {
              id: 1,
              user_id: 2,
              title: 'Safe Note',
              content: '<p>Hello <strong>world</strong></p>',
            },
          ],
        ]);

        await createUserNote(2, {
          title: 'Safe Note',
          content: '<p>Hello <strong>world</strong></p><script>alert(1)</script>',
        });

        const insertedParams = queryStub.firstCall.args[1];
        expect(insertedParams[2]).to.equal('<p>Hello <strong>world</strong></p>');
      } catch (err) {
        throw err;
      }
    });

    it('throws 400 when note title is empty', async () => {
      try {
        await createUserNote(2, { title: '   ', content: '<p>Text</p>' });
        expect.fail('Expected validation error');
      } catch (err) {
        expect(err.statusCode).to.equal(400);
      }
    });

    it('throws 404 when note does not exist or belongs to another user', async () => {
      try {
        sinon.stub(pool, 'query').resolves([[]]);

        await getUserNote(2, '42');
        expect.fail('Expected 404 error');
      } catch (err) {
        expect(err.statusCode).to.equal(404);
      }
    });
  });

  describe('noteController', () => {
    it('listNotes returns 200 with user notes', async () => {
      try {
        const notes = [{ id: 1, title: 'A', content: '<p>Body</p>' }];
        sinon.stub(pool, 'query').resolves([notes]);

        const req = { user: { id: 1 } };
        const res = createMockRes();

        await listNotes(req, res, sinon.spy());

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ notes });
      } catch (err) {
        throw err;
      }
    });

    it('getNote returns 200 with the note', async () => {
      try {
        const note = { id: 1, title: 'A', content: '<p>Body</p>' };
        sinon.stub(pool, 'query').resolves([[note]]);

        const req = { user: { id: 1 }, params: { id: '1' } };
        const res = createMockRes();

        await getNote(req, res, sinon.spy());

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ note });
      } catch (err) {
        throw err;
      }
    });

    it('createNote returns 201 with the created note', async () => {
      try {
        const note = { id: 4, title: 'New', content: '<p>Hi</p>' };
        const queryStub = sinon.stub(pool, 'query');
        queryStub.onCall(0).resolves([{ insertId: 4 }]);
        queryStub.onCall(1).resolves([[note]]);

        const req = {
          user: { id: 1 },
          body: { title: 'New', content: '<p>Hi</p>' },
          log: { info: sinon.spy() },
        };
        const res = createMockRes();

        await createNote(req, res, sinon.spy());

        expect(res.statusCode).to.equal(201);
        expect(res.body).to.deep.equal({ note });
      } catch (err) {
        throw err;
      }
    });

    it('updateNote returns 200 with the updated note', async () => {
      try {
        const note = { id: 4, title: 'Edited', content: '<p>Updated</p>' };
        const queryStub = sinon.stub(pool, 'query');
        queryStub.onCall(0).resolves([{ affectedRows: 1 }]);
        queryStub.onCall(1).resolves([[note]]);

        const req = {
          user: { id: 1 },
          params: { id: '4' },
          body: { title: 'Edited', content: '<p>Updated</p>' },
          log: { info: sinon.spy() },
        };
        const res = createMockRes();

        await updateNote(req, res, sinon.spy());

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ note });
      } catch (err) {
        throw err;
      }
    });

    it('deleteNote returns 200 when moved to trash', async () => {
      try {
        sinon.stub(pool, 'query').resolves([{ affectedRows: 1 }]);

        const req = {
          user: { id: 1 },
          params: { id: '4' },
          log: { info: sinon.spy() },
        };
        const res = createMockRes();

        await deleteNote(req, res, sinon.spy());

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ message: 'Note moved to trash' });
      } catch (err) {
        throw err;
      }
    });

    it('listTrash returns 200 with trashed notes', async () => {
      try {
        const notes = [{ id: 2, title: 'Deleted', content: '<p>Old</p>' }];
        sinon.stub(pool, 'query').resolves([notes]);

        const req = { user: { id: 1 } };
        const res = createMockRes();

        await listTrash(req, res, sinon.spy());

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ notes });
      } catch (err) {
        throw err;
      }
    });

    it('restoreNote returns 200 with the restored note', async () => {
      try {
        const note = { id: 2, title: 'Restored', content: '<p>Back</p>' };
        const queryStub = sinon.stub(pool, 'query');
        queryStub.onCall(0).resolves([{ affectedRows: 1 }]);
        queryStub.onCall(1).resolves([[note]]);

        const req = {
          user: { id: 1 },
          params: { id: '2' },
          log: { info: sinon.spy() },
        };
        const res = createMockRes();

        await restoreNote(req, res, sinon.spy());

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ note });
      } catch (err) {
        throw err;
      }
    });

    it('permanentDeleteNote returns 200 when permanently deleted', async () => {
      try {
        sinon.stub(pool, 'query').resolves([{ affectedRows: 1 }]);

        const req = {
          user: { id: 1 },
          params: { id: '2' },
          log: { info: sinon.spy() },
        };
        const res = createMockRes();

        await permanentDeleteNote(req, res, sinon.spy());

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ message: 'Note permanently deleted' });
      } catch (err) {
        throw err;
      }
    });

    it('emptyTrash returns 200 with deletedCount', async () => {
      try {
        sinon.stub(pool, 'query').resolves([{ affectedRows: 3 }]);

        const req = {
          user: { id: 1 },
          log: { info: sinon.spy() },
        };
        const res = createMockRes();

        await emptyTrash(req, res, sinon.spy());

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ message: 'Trash emptied', deletedCount: 3 });
      } catch (err) {
        throw err;
      }
    });
  });
});
