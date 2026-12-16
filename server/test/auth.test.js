import bcrypt from 'bcryptjs';
import { expect } from 'chai';
import sinon from 'sinon';
import { pool } from '../src/config/db.js';
import { login, logout, me, signup } from '../src/controllers/authController.js';
import { loginUser, signupUser } from '../src/services/authService.js';

function createMockRes() {
  return {
    statusCode: null,
    body: null,
    cookieCalls: [],
    clearedCookies: [],
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    cookie(name, value, options) {
      this.cookieCalls.push({ name, value, options });
      return this;
    },
    clearCookie(name, options) {
      this.clearedCookies.push({ name, options });
      return this;
    },
  };
}

describe('Auth Service & Controller', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('authService', () => {
    it('rejects signup with short password', async () => {
      try {
        await signupUser({
          name: 'Zain',
          email: 'zain@example.com',
          password: '123',
        });
        expect.fail('Expected signupUser to throw');
      } catch (err) {
        expect(err.statusCode).to.equal(400);
        expect(err.message).to.include('6 characters');
      }
    });

    it('rejects signup when email is already registered', async () => {
      try {
        sinon.stub(pool, 'query').resolves([[{ id: 1, email: 'zain@example.com' }]]);

        await signupUser({
          name: 'Zain',
          email: 'zain@example.com',
          password: 'password123',
        });
        expect.fail('Expected duplicate signup to throw');
      } catch (err) {
        expect(err.statusCode).to.equal(409);
      }
    });

    it('logs in a user with valid credentials and returns a JWT', async () => {
      try {
        const hash = await bcrypt.hash('password123', 4);
        sinon.stub(pool, 'query').resolves([
          [
            {
              id: 1,
              name: 'Zain',
              email: 'zain@example.com',
              password_hash: hash,
            },
          ],
        ]);

        const result = await loginUser({
          email: 'zain@example.com',
          password: 'password123',
        });

        expect(result.user.email).to.equal('zain@example.com');
        expect(result.user).to.not.have.property('password_hash');
        expect(result.token).to.be.a('string');
      } catch (err) {
        throw err;
      }
    });

    it('rejects login with wrong password', async () => {
      try {
        const hash = await bcrypt.hash('password123', 4);
        sinon.stub(pool, 'query').resolves([
          [
            {
              id: 1,
              name: 'Zain',
              email: 'zain@example.com',
              password_hash: hash,
            },
          ],
        ]);

        await loginUser({
          email: 'zain@example.com',
          password: 'wrongpassword',
        });
        expect.fail('Expected loginUser to throw');
      } catch (err) {
        expect(err.statusCode).to.equal(401);
      }
    });
  });

  describe('authController', () => {
    it('signup returns 201 and sets an HttpOnly token cookie', async () => {
      try {
        const createdUser = { id: 1, name: 'Zain', email: 'zain@example.com' };
        const queryStub = sinon.stub(pool, 'query');
        queryStub.onCall(0).resolves([[]]);
        queryStub.onCall(1).resolves([{ insertId: 1 }]);
        queryStub.onCall(2).resolves([[createdUser]]);

        const req = {
          body: { name: 'Zain', email: 'zain@example.com', password: 'password123' },
          log: { info: sinon.spy() },
        };
        const res = createMockRes();
        const next = sinon.spy();

        await signup(req, res, next);

        expect(next.called).to.be.false;
        expect(res.statusCode).to.equal(201);
        expect(res.body).to.deep.equal({ user: createdUser });
        expect(res.cookieCalls).to.have.lengthOf(1);
        expect(res.cookieCalls[0].options.httpOnly).to.be.true;
      } catch (err) {
        throw err;
      }
    });

    it('login returns 200 and sets cookie', async () => {
      try {
        const hash = await bcrypt.hash('password123', 4);
        sinon.stub(pool, 'query').resolves([
          [
            {
              id: 1,
              name: 'Zain',
              email: 'zain@example.com',
              password_hash: hash,
            },
          ],
        ]);

        const req = {
          body: { email: 'zain@example.com', password: 'password123' },
          log: { info: sinon.spy() },
        };
        const res = createMockRes();
        const next = sinon.spy();

        await login(req, res, next);

        expect(res.statusCode).to.equal(200);
        expect(res.cookieCalls).to.have.lengthOf(1);
      } catch (err) {
        throw err;
      }
    });

    it('logout clears the token cookie and returns 200', () => {
      const req = { user: { id: 1 }, log: { info: sinon.spy() } };
      const res = createMockRes();

      logout(req, res);

      expect(res.statusCode).to.equal(200);
      expect(res.clearedCookies).to.have.lengthOf(1);
      expect(res.clearedCookies[0].name).to.equal('token');
    });

    it('me returns the authenticated user', async () => {
      try {
        const user = { id: 1, name: 'Zain', email: 'zain@example.com' };
        sinon.stub(pool, 'query').resolves([[user]]);

        const req = { user: { id: 1 } };
        const res = createMockRes();
        const next = sinon.spy();

        await me(req, res, next);

        expect(res.statusCode).to.equal(200);
        expect(res.body).to.deep.equal({ user });
      } catch (err) {
        throw err;
      }
    });
  });
});
