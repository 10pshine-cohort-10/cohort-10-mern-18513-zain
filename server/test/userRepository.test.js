import { expect } from 'chai';
import sinon from 'sinon';
import { pool } from '../src/config/db.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
} from '../src/repositories/userRepository.js';

describe('userRepository', () => {
  afterEach(() => {
    sinon.restore();
  });

  it('findUserByEmail returns the matching user or null', async () => {
    try {
      const fakeUser = { id: 1, name: 'Zain', email: 'zain@example.com' };
      const queryStub = sinon.stub(pool, 'query').resolves([[fakeUser]]);

      const result = await findUserByEmail('zain@example.com');

      expect(result).to.deep.equal(fakeUser);
      expect(queryStub.calledOnce).to.be.true;
    } catch (err) {
      throw err;
    }
  });

  it('findUserById returns null when no user exists', async () => {
    try {
      sinon.stub(pool, 'query').resolves([[]]);

      const result = await findUserById(999);

      expect(result).to.be.null;
    } catch (err) {
      throw err;
    }
  });

  it('createUser inserts a user and returns the created record', async () => {
    try {
      const createdUser = { id: 3, name: 'Zain', email: 'zain@example.com' };
      const queryStub = sinon.stub(pool, 'query');
      queryStub.onFirstCall().resolves([{ insertId: 3 }]);
      queryStub.onSecondCall().resolves([[createdUser]]);

      const result = await createUser({
        name: 'Zain',
        email: 'zain@example.com',
        passwordHash: 'hashed-pw',
      });

      expect(result).to.deep.equal(createdUser);
      expect(queryStub.calledTwice).to.be.true;
    } catch (err) {
      throw err;
    }
  });
});
