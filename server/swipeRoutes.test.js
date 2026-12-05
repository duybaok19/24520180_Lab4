import express from 'express';
import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createSwipeRouter } from './swipeRoutes.js';

const PROFILE_A = '507f1f77bcf86cd799439011';
const PROFILE_B = '507f1f77bcf86cd799439012';

const SWIPE_A = '507f1f77bcf86cd799439021';
const SWIPE_B = '507f1f77bcf86cd799439022';
const SWIPE_C = '507f1f77bcf86cd799439023';

let profiles;
let swipes;
let nextId;
let app;

function createFakeModels() {
  const Profile = {
    find() {
      return {
        lean: async () => profiles,
      };
    },
  };

  const Swipe = {
    find() {
      return {
        sort(sortOptions) {
          return {
            lean: async () => {
              const [field, direction] = Object.entries(sortOptions)[0];

              return [...swipes].sort((a, b) => {
                const comparison =
                  new Date(a[field]).getTime() -
                  new Date(b[field]).getTime();

                return direction === -1 ? -comparison : comparison;
              });
            },
          };
        },
      };
    },

    async create(doc) {
      // Giá trị mặc định đứng trước, doc đứng sau: nếu router để lọt trường của client
      // (createdAt, admin...) thì chúng sẽ thắng và test chống mass assignment sẽ đỏ.
      const record = {
        _id: nextId(),
        createdAt: new Date(),
        ...doc,
      };

      swipes.push(record);
      return record;
    },

    async findByIdAndDelete(id) {
      const index = swipes.findIndex(
        (swipe) => swipe._id === id
      );

      if (index === -1) return null;

      return swipes.splice(index, 1)[0];
    },
  };

  return { Profile, Swipe };
}

function createApp() {
  const { Profile, Swipe } = createFakeModels();

  const server = express();
  server.use(express.json());
  server.use('/api', createSwipeRouter({ Profile, Swipe }));

  return server;
}

function makeSwipe(_id, profileId, action, createdAt) {
  return {
    _id,
    profileId,
    action,
    createdAt: new Date(createdAt),
  };
}

beforeEach(() => {
  profiles = [
    { _id: PROFILE_A, name: 'Profile A' },
    { _id: PROFILE_B, name: 'Profile B' },
  ];

  swipes = [];

  let counter = 100;

  nextId = () => {
    counter += 1;
    return counter.toString(16).padStart(24, '0');
  };

  app = createApp();
});

describe('GET /api/profiles', () => {
  it('returns 200 and an array of profiles', async () => {
    const response = await request(app).get('/api/profiles');

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body));
    assert.equal(response.body.length, 2);
    assert.equal(response.body[0]._id, PROFILE_A);
  });
});

describe('GET /api/swipes', () => {
  it('returns 200 and swipes ordered from oldest to newest', async () => {
    swipes.push(
      makeSwipe(SWIPE_C, PROFILE_A, 'PASS', '2026-01-03T10:00:00Z'),
      makeSwipe(SWIPE_A, PROFILE_A, 'LIKE', '2026-01-01T10:00:00Z'),
      makeSwipe(SWIPE_B, PROFILE_B, 'NOPE', '2026-01-02T10:00:00Z')
    );

    const response = await request(app).get('/api/swipes');

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body));

    assert.deepEqual(
      response.body.map((swipe) => swipe._id),
      [SWIPE_A, SWIPE_B, SWIPE_C]
    );
  });
});

describe('POST /api/swipe', () => {
  it('creates a valid swipe and returns 201 with an _id', async () => {
    const response = await request(app)
      .post('/api/swipe')
      .send({
        profileId: PROFILE_A,
        action: 'LIKE',
      });

    assert.equal(response.status, 201);
    assert.match(response.body._id, /^[0-9a-f]{24}$/);
    assert.equal(response.body.profileId, PROFILE_A);
    assert.equal(response.body.action, 'LIKE');
    assert.ok(response.body.createdAt);
  });

  it('returns 400 when action is invalid', async () => {
    const response = await request(app)
      .post('/api/swipe')
      .send({
        profileId: PROFILE_A,
        action: 'LOVE',
      });

    assert.equal(response.status, 400);
    assert.ok(response.body.error);
    assert.equal(swipes.length, 0);
  });

  it('returns 400 when profileId is missing', async () => {
    const response = await request(app)
      .post('/api/swipe')
      .send({
        action: 'LIKE',
      });

    assert.equal(response.status, 400);
    assert.ok(response.body.error);
    assert.equal(swipes.length, 0);
  });

  it('returns 400 when profileId is not a valid ObjectId', async () => {
    const response = await request(app)
      .post('/api/swipe')
      .send({
        profileId: 'abc',
        action: 'LIKE',
      });

    assert.equal(response.status, 400);
    assert.ok(response.body.error);
    assert.equal(swipes.length, 0);
  });

  it('does not persist unexpected fields (mass assignment protection)', async () => {
    const response = await request(app)
      .post('/api/swipe')
      .send({
        profileId: PROFILE_A,
        action: 'LIKE',
        createdAt: '2000-01-01T00:00:00Z',
        admin: true,
      });

    assert.equal(response.status, 201);

    const savedSwipe = swipes.find(
      (swipe) => swipe._id === response.body._id
    );

    assert.ok(savedSwipe);
    assert.equal(savedSwipe.profileId, PROFILE_A);
    assert.equal(savedSwipe.action, 'LIKE');
    assert.equal(savedSwipe.admin, undefined);
    assert.notEqual(
      new Date(savedSwipe.createdAt).toISOString(),
      '2000-01-01T00:00:00.000Z'
    );
  });

  it('returns 400 when profileId is a 12-character string', async () => {
    // mongoose.isValidObjectId('123456789012') trả true, nên router phải kiểm tra đúng 24 ký tự hex
    const response = await request(app)
      .post('/api/swipe')
      .send({ profileId: '123456789012', action: 'LIKE' });

    assert.equal(response.status, 400);
    assert.equal(swipes.length, 0);
  });

  it('returns 400 when profileId is not a string', async () => {
    const response = await request(app)
      .post('/api/swipe')
      .send({ profileId: { $ne: null }, action: 'LIKE' });

    assert.equal(response.status, 400);
    assert.equal(swipes.length, 0);
  });
});

describe('DELETE /api/swipe/:id', () => {
  it('deletes an existing swipe and returns 204', async () => {
    swipes.push(
      makeSwipe(SWIPE_A, PROFILE_A, 'LIKE', '2026-01-01T10:00:00Z')
    );

    const response = await request(app).delete(
      `/api/swipe/${SWIPE_A}`
    );

    assert.equal(response.status, 204);
    assert.equal(response.text, '');

    const getResponse = await request(app).get('/api/swipes');

    assert.equal(getResponse.status, 200);
    assert.equal(getResponse.body.length, 0);
  });

  it('returns 400 when the ID is not a valid ObjectId', async () => {
    const response = await request(app).delete('/api/swipe/abc');

    assert.equal(response.status, 400);
    assert.ok(response.body.error);
  });

  it('returns 404 when the ID is valid but does not exist', async () => {
    const response = await request(app).delete(
      '/api/swipe/507f1f77bcf86cd799439099'
    );

    assert.equal(response.status, 404);
    assert.ok(response.body.error);
  });
});