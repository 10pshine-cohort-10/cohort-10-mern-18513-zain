import { expect } from 'chai';
import jwt from 'jsonwebtoken';
import sinon from 'sinon';
import { env } from '../src/config/env.js';
import { AppError } from '../src/errors/AppError.js';
import { requireAuth } from '../src/middleware/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { notFound } from '../src/middleware/notFound.js';

function createMockRes() {
  const res = {
    headersSent: false,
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
  return res;
}

describe('Middleware', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('notFound', () => {
    it('passes a 404 AppError to next', () => {
      const req = { method: 'GET', originalUrl: '/unknown' };
      const next = sinon.spy();

      notFound(req, {}, next);

      expect(next.calledOnce).to.be.true;
      const err = next.firstCall.args[0];
      expect(err).to.be.instanceOf(AppError);
      expect(err.statusCode).to.equal(404);
      expect(err.message).to.include('/unknown');
    });
  });

  describe('errorHandler', () => {
    it('returns the statusCode and message for an AppError', () => {
      const req = { log: { warn: sinon.spy(), error: sinon.spy() } };
      const res = createMockRes();
      const next = sinon.spy();

      errorHandler(new AppError('Note not found', 404), req, res, next);

      expect(res.statusCode).to.equal(404);
      expect(res.body).to.deep.equal({ error: 'Note not found' });
      expect(req.log.warn.calledOnce).to.be.true;
    });

    it('returns 400 for malformed JSON syntax errors', () => {
      const req = { log: { warn: sinon.spy(), error: sinon.spy() } };
      const res = createMockRes();
      const badJsonErr = new SyntaxError('Unexpected token');
      badJsonErr.status = 400;
      badJsonErr.body = '{bad';

      errorHandler(badJsonErr, req, res, sinon.spy());

      expect(res.statusCode).to.equal(400);
      expect(res.body).to.deep.equal({ error: 'Invalid JSON payload' });
    });

    it('returns 500 and logs an error for unexpected failures', () => {
      const req = { log: { warn: sinon.spy(), error: sinon.spy() } };
      const res = createMockRes();

      errorHandler(new Error('Database crashed'), req, res, sinon.spy());

      expect(res.statusCode).to.equal(500);
      expect(req.log.error.calledOnce).to.be.true;
    });
  });

  describe('requireAuth', () => {
    it('calls next with 401 when no token is provided', () => {
      const req = { cookies: {}, headers: {} };
      const next = sinon.spy();

      requireAuth(req, {}, next);

      const err = next.firstCall.args[0];
      expect(err).to.be.instanceOf(AppError);
      expect(err.statusCode).to.equal(401);
    });

    it('attaches req.user when a valid cookie token is provided', () => {
      const token = jwt.sign({ id: 7, email: 'zain@example.com' }, env.jwt.secret);
      const req = { cookies: { token }, headers: {} };
      const next = sinon.spy();

      requireAuth(req, {}, next);

      expect(next.calledOnceWithExactly()).to.be.true;
      expect(req.user).to.deep.equal({ id: 7, email: 'zain@example.com' });
    });

    it('attaches req.user when a valid Bearer token is provided', () => {
      const token = jwt.sign({ id: 9, email: 'test@example.com' }, env.jwt.secret);
      const req = { cookies: {}, headers: { authorization: `Bearer ${token}` } };
      const next = sinon.spy();

      requireAuth(req, {}, next);

      expect(next.calledOnceWithExactly()).to.be.true;
      expect(req.user).to.deep.equal({ id: 9, email: 'test@example.com' });
    });

    it('calls next with 401 when token is invalid', () => {
      const req = { cookies: { token: 'bad-token' }, headers: {} };
      const next = sinon.spy();

      requireAuth(req, {}, next);

      const err = next.firstCall.args[0];
      expect(err).to.be.instanceOf(AppError);
      expect(err.statusCode).to.equal(401);
    });
  });
});
