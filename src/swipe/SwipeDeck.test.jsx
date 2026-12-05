import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SwipeDeck } from './SwipeDeck.jsx';

const PROFILES = [
  {
    _id: '111111111111111111111111',
    name: 'Ava',
    age: 21,
    bio: 'Likes coffee and books.',
    tags: ['coffee', 'books'],
  },
  {
    _id: '222222222222222222222222',
    name: 'Ben',
    age: 24,
    bio: 'Enjoys music.',
    tags: ['music'],
  },
  {
    _id: '333333333333333333333333',
    name: 'Cara',
    age: 23,
    bio: 'Loves travelling.',
    tags: ['travel'],
  },
];

let profiles;
let swipes;
let fetchMock;
let nextSwipeId;
let failures;

function createResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

function pathOf(url) {
  return new URL(url, 'http://localhost').pathname;
}

/**
 * Fetch mock hoạt động như một server REST nhỏ trong bộ nhớ.
 * GET /api/profiles, GET /api/swipes, POST /api/swipe, DELETE /api/swipe/:id
 */
function createFakeServer() {
  return vi.fn(async (url, options = {}) => {
    const pathname = pathOf(url);
    const method = (options.method ?? 'GET').toUpperCase();

    if (method === 'GET' && pathname === '/api/profiles') {
      if (failures.profiles) return createResponse(500, { error: 'boom' });
      return createResponse(200, structuredClone(profiles));
    }

    if (method === 'GET' && pathname === '/api/swipes') {
      return createResponse(200, structuredClone(swipes));
    }

    if (method === 'POST' && pathname === '/api/swipe') {
      if (failures.post) return createResponse(500, { error: 'boom' });

      const body = JSON.parse(options.body ?? '{}');
      const created = {
        _id: `swipe-${nextSwipeId++}`,
        profileId: body.profileId,
        action: body.action,
        createdAt: new Date().toISOString(),
      };
      swipes.push(created);
      return createResponse(201, structuredClone(created));
    }

    const deleteMatch = pathname.match(/^\/api\/swipe\/([^/]+)$/);
    if (method === 'DELETE' && deleteMatch) {
      if (failures.delete) return createResponse(500, { error: 'boom' });

      const id = decodeURIComponent(deleteMatch[1]);
      const index = swipes.findIndex((swipe) => swipe._id === id);
      if (index === -1) return createResponse(404, { error: 'not found' });

      swipes.splice(index, 1);
      return createResponse(200, { message: 'Deleted' });
    }

    return createResponse(404, { error: 'Route not found' });
  });
}

function callsWith(method, matchPath) {
  return fetchMock.mock.calls.filter(
    ([url, options = {}]) =>
      (options.method ?? 'GET').toUpperCase() === method &&
      matchPath(pathOf(url))
  );
}

const getPostCalls = () => callsWith('POST', (p) => p === '/api/swipe');
const getDeleteCalls = () =>
  callsWith('DELETE', (p) => p.startsWith('/api/swipe/'));
const postedBodies = () => getPostCalls().map(([, o]) => JSON.parse(o.body));
const deletedIds = () =>
  getDeleteCalls().map(([url]) => pathOf(url).split('/').pop());

// Contract UI: đúng MỘT role="article" là thẻ hiện tại.
async function expectCurrent(name) {
  await waitFor(() =>
    expect(screen.getByRole('article')).toHaveTextContent(name)
  );
}

// Contract UI: một phần tử chứa văn bản "Điểm: <số>".
async function expectScore(score) {
  await waitFor(() =>
    expect(screen.getByText(/điểm\s*:/i)).toHaveTextContent(
      new RegExp(`điểm\\s*:\\s*${score}(?!\\d)`, 'i')
    )
  );
}

async function renderDeck() {
  render(<SwipeDeck />);
  await screen.findByRole('article');
  return userEvent.setup();
}

const clickButton = (user, name) =>
  user.click(screen.getByRole('button', { name }));

function drag(element, dx, dy = 0) {
  const startX = 200;
  const startY = 200;
  const common = { pointerId: 1, pointerType: 'touch' };

  fireEvent.pointerDown(element, { ...common, clientX: startX, clientY: startY });
  fireEvent.pointerMove(element, {
    ...common,
    clientX: startX + dx,
    clientY: startY + dy,
  });
  fireEvent.pointerUp(element, {
    ...common,
    clientX: startX + dx,
    clientY: startY + dy,
  });
}

beforeEach(() => {
  profiles = structuredClone(PROFILES);
  swipes = [];
  nextSwipeId = 1;
  failures = { profiles: false, post: false, delete: false };
  fetchMock = createFakeServer();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SwipeDeck', () => {
  it('tải dữ liệu: chỉ hiện thẻ đầu tiên và điểm 0', async () => {
    await renderDeck();

    const card = screen.getByRole('article');
    expect(card).toHaveTextContent('Ava');
    expect(card).toHaveTextContent('21');
    expect(screen.queryByText('Ben')).not.toBeInTheDocument();
    await expectScore(0);
  });

  it('lỗi tải hồ sơ: hiện role="alert" và không có thẻ', async () => {
    failures.profiles = true;
    render(<SwipeDeck />);

    expect(await screen.findByRole('alert')).not.toBeEmptyDOMElement();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.queryByText('Hết thẻ')).not.toBeInTheDocument();
  });

  describe('bàn phím', () => {
    it.each([
      ['{ArrowRight}', 'LIKE', 10],
      ['{ArrowLeft}', 'NOPE', -5],
      ['{ArrowUp}', 'PASS', -5],
    ])('phím %s gửi %s và điểm là %i', async (key, action, score) => {
      const user = await renderDeck();

      await user.keyboard(key);

      await expectCurrent('Ben');
      await expectScore(score);
      expect(postedBodies()).toEqual([
        { profileId: PROFILES[0]._id, action },
      ]);
    });

    it('Backspace hoàn tác swipe gần nhất', async () => {
      const user = await renderDeck();

      await user.keyboard('{ArrowRight}');
      await expectCurrent('Ben');
      await expectScore(10);

      await user.keyboard('{Backspace}');

      await expectCurrent('Ava');
      await expectScore(0);
      expect(deletedIds()).toEqual(['swipe-1']);
    });

    it('Backspace khi chưa có lịch sử: không gọi DELETE, thẻ giữ nguyên', async () => {
      const user = await renderDeck();

      await user.keyboard('{Backspace}');

      expect(getDeleteCalls()).toHaveLength(0);
      expect(screen.getByRole('article')).toHaveTextContent('Ava');
      await expectScore(0);
    });
  });

  describe('nút có tên truy cập', () => {
    it.each([
      ['Thích', 'LIKE', 10],
      ['Không thích', 'NOPE', -5],
      ['Bỏ qua', 'PASS', -5],
    ])('nút "%s" gửi %s và điểm là %i', async (name, action, score) => {
      const user = await renderDeck();

      await clickButton(user, name);

      await expectCurrent('Ben');
      await expectScore(score);
      expect(postedBodies()).toEqual([
        { profileId: PROFILES[0]._id, action },
      ]);
    });

    it('nút "Hoàn tác" đưa thẻ trước đó trở lại', async () => {
      const user = await renderDeck();

      await clickButton(user, 'Thích');
      await expectCurrent('Ben');

      await clickButton(user, 'Hoàn tác');

      await expectCurrent('Ava');
      await expectScore(0);
      expect(deletedIds()).toEqual(['swipe-1']);
    });
  });

  it('hoàn tác theo LIFO: xóa swipe mới nhất trước và tính lại điểm', async () => {
    const user = await renderDeck();

    await clickButton(user, 'Thích'); // Ava +10 (swipe-1)
    await expectCurrent('Ben');
    await clickButton(user, 'Không thích'); // Ben -5 (swipe-2)
    await expectCurrent('Cara');
    await expectScore(5);

    await clickButton(user, 'Hoàn tác');
    await expectCurrent('Ben');
    await expectScore(10);

    await clickButton(user, 'Hoàn tác');
    await expectCurrent('Ava');
    await expectScore(0);

    expect(deletedIds()).toEqual(['swipe-2', 'swipe-1']);
  });

  it('mỗi swipe đúng một POST JSON với profileId là _id', async () => {
    const user = await renderDeck();

    await clickButton(user, 'Thích');
    await expectCurrent('Ben');
    await clickButton(user, 'Bỏ qua');
    await expectCurrent('Cara');

    expect(getPostCalls()).toHaveLength(2);
    expect(postedBodies()).toEqual([
      { profileId: PROFILES[0]._id, action: 'LIKE' },
      { profileId: PROFILES[1]._id, action: 'PASS' },
    ]);

    const headers = new Headers(getPostCalls()[0][1].headers);
    expect(headers.get('content-type')).toMatch(/application\/json/);
  });

  describe('gesture kéo (pointer)', () => {
    it.each([
      ['phải', 'LIKE', 60, 0, 10],
      ['trái', 'NOPE', -60, 0, -5],
      ['lên', 'PASS', 0, -70, -5],
    ])('kéo %s vượt ngưỡng 50px gửi %s', async (_label, action, dx, dy, score) => {
      await renderDeck();

      drag(screen.getByRole('article'), dx, dy);

      await expectCurrent('Ben');
      await expectScore(score);
      expect(postedBodies()).toEqual([
        { profileId: PROFILES[0]._id, action },
      ]);
    });

    it.each([
      ['phải 49px', 49, 0],
      ['trái 49px', -49, 0],
      ['lên 49px', 0, -49],
      ['xuống 80px (không có hành động)', 0, 80],
    ])('kéo %s thì không swipe', async (_label, dx, dy) => {
      await renderDeck();

      drag(screen.getByRole('article'), dx, dy);

      expect(getPostCalls()).toHaveLength(0);
      expect(screen.getByRole('article')).toHaveTextContent('Ava');
      await expectScore(0);
    });

    it('pointerup không có pointerdown trước: không lỗi, không swipe', async () => {
      await renderDeck();

      expect(() => {
        fireEvent.pointerUp(screen.getByRole('article'), {
          pointerId: 1,
          pointerType: 'touch',
          clientX: 400,
          clientY: 200,
        });
      }).not.toThrow();

      expect(getPostCalls()).toHaveLength(0);
      expect(screen.getByRole('article')).toHaveTextContent('Ava');
    });
  });

  it('hết thẻ hiện "Hết thẻ" và hoàn tác thì thẻ quay lại', async () => {
    profiles = [structuredClone(PROFILES[0])];
    const user = await renderDeck();

    await clickButton(user, 'Thích');

    expect(await screen.findByText('Hết thẻ')).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    await expectScore(10);

    await clickButton(user, 'Hoàn tác');

    await expectCurrent('Ava');
    await expectScore(0);
    expect(screen.queryByText('Hết thẻ')).not.toBeInTheDocument();
  });

  it('POST lỗi: hiện alert, điểm và thẻ không đổi, không có swipe lưu', async () => {
    failures.post = true;
    const user = await renderDeck();

    await clickButton(user, 'Thích');

    expect(await screen.findByRole('alert')).not.toBeEmptyDOMElement();
    expect(screen.getByRole('article')).toHaveTextContent('Ava');
    await expectScore(0);
    expect(getPostCalls()).toHaveLength(1);
    expect(swipes).toHaveLength(0);
  });

  it('DELETE lỗi: hiện alert, thẻ và điểm giữ nguyên như trước khi hoàn tác', async () => {
    const user = await renderDeck();

    await clickButton(user, 'Thích');
    await expectCurrent('Ben');
    await expectScore(10);

    failures.delete = true;
    await clickButton(user, 'Hoàn tác');

    expect(await screen.findByRole('alert')).not.toBeEmptyDOMElement();
    expect(screen.getByRole('article')).toHaveTextContent('Ben');
    await expectScore(10);
  });

  describe('lịch sử có sẵn từ server', () => {
    beforeEach(() => {
      swipes = [
        {
          _id: 'swipe-existing-1',
          profileId: PROFILES[0]._id,
          action: 'LIKE',
          createdAt: '2026-01-01T10:00:00.000Z',
        },
        {
          _id: 'swipe-existing-2',
          profileId: PROFILES[1]._id,
          action: 'NOPE',
          createdAt: '2026-01-01T11:00:00.000Z',
        },
      ];
    });

    it('không hiện lại thẻ đã swipe, điểm tính từ lịch sử, không POST mới', async () => {
      await renderDeck();

      expect(screen.getByRole('article')).toHaveTextContent('Cara');
      expect(screen.queryByText('Ava')).not.toBeInTheDocument();
      expect(screen.queryByText('Ben')).not.toBeInTheDocument();
      await expectScore(5);
      expect(getPostCalls()).toHaveLength(0);
    });

    it('hoàn tác xóa đúng swipe mới nhất của lịch sử', async () => {
      const user = await renderDeck();

      await clickButton(user, 'Hoàn tác');

      await expectCurrent('Ben');
      await expectScore(10);
      expect(deletedIds()).toEqual(['swipe-existing-2']);
    });
  });
});