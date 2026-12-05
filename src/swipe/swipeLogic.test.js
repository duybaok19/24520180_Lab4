import { describe, it, expect } from 'vitest';
import {
  DIRECTION_TO_ACTION,
  pushSwipe,
  popSwipe,
  scoreOf,
  remainingDeck,
  classifyGesture,
} from './swipeLogic';

describe('DIRECTION_TO_ACTION', () => {
  it('maps all three directions to the correct actions', () => {
    expect(DIRECTION_TO_ACTION).toEqual({
      right: 'LIKE',
      left: 'NOPE',
      up: 'PASS',
    });
  });
});

describe('scoreOf', () => {
  it('returns 0 for an empty history', () => {
    expect(scoreOf([])).toBe(0);
  });

  it('adds 10 points for LIKE', () => {
    expect(scoreOf([{ type: 'LIKE' }])).toBe(10);
  });

  it('subtracts 5 points for NOPE', () => {
    expect(scoreOf([{ type: 'NOPE' }])).toBe(-5);
  });

  it('subtracts 5 points for PASS', () => {
    expect(scoreOf([{ type: 'PASS' }])).toBe(-5);
  });

  it('calculates mixed actions correctly', () => {
    const history = [
      { type: 'LIKE' },
      { type: 'NOPE' },
      { type: 'PASS' },
    ];

    expect(scoreOf(history)).toBe(0);
  });

  it('allows negative scores', () => {
    const history = [
      { type: 'NOPE' },
      { type: 'NOPE' },
      { type: 'NOPE' },
    ];

    expect(scoreOf(history)).toBe(-15);
  });

  it('calculates asymmetric scores correctly', () => {
    const history = [
      { type: 'LIKE' },
      { type: 'LIKE' },
      { type: 'NOPE' },
      { type: 'NOPE' },
      { type: 'NOPE' },
    ];

    expect(scoreOf(history)).toBe(5);
  });
});

describe('pushSwipe', () => {
  it('returns a new array without mutating the original', () => {
    const history = Object.freeze([
      { id: 'swipe-1', profileId: 'A', type: 'LIKE' },
    ]);

    const entry = { id: 'swipe-2', profileId: 'B', type: 'NOPE' };

    expect(() => pushSwipe(history, entry)).not.toThrow();

    const result = pushSwipe(history, entry);

    expect(result).not.toBe(history);
    expect(result).toEqual([...history, entry]);
    expect(history).toHaveLength(1);
  });

  it('adds the new swipe to the end of the history', () => {
    const history = [];
    const entry = { id: 'swipe-A', profileId: 'A', type: 'LIKE' };

    expect(pushSwipe(history, entry)).toEqual([entry]);
  });
});

describe('popSwipe', () => {
  it('returns a new array without mutating the original', () => {
    const history = Object.freeze([
      { id: 'swipe-A', profileId: 'A', type: 'LIKE' },
      { id: 'swipe-B', profileId: 'B', type: 'NOPE' },
    ]);

    expect(() => popSwipe(history)).not.toThrow();

    const result = popSwipe(history);

    expect(result).not.toBe(history);
    expect(result).toEqual([history[0]]);
    expect(history).toHaveLength(2);
  });

  it('removes the most recent swipe using LIFO order', () => {
    const A = { id: 'A', profileId: 'A', type: 'LIKE' };
    const B = { id: 'B', profileId: 'B', type: 'NOPE' };
    const C = { id: 'C', profileId: 'C', type: 'PASS' };

    const history = pushSwipe(
      pushSwipe(pushSwipe([], A), B),
      C
    );

    expect(popSwipe(history)).toEqual([A, B]);
  });

  it('returns an empty array when popping an empty history', () => {
    expect(popSwipe([])).toEqual([]);
  });
});

describe('remainingDeck', () => {
  // Profile lấy từ MongoDB (.lean()) có trường _id, history[].profileId lưu giá trị _id đó.
  const profiles = [
    { _id: 'A', name: 'Profile A' },
    { _id: 'B', name: 'Profile B' },
    { _id: 'C', name: 'Profile C' },
    { _id: 'D', name: 'Profile D' },
  ];

  it('removes profiles that already appear in history', () => {
    const history = [
      { id: 'swipe-A', profileId: 'A', type: 'LIKE' },
      { id: 'swipe-C', profileId: 'C', type: 'NOPE' },
    ];

    expect(remainingDeck(profiles, history)).toEqual([
      profiles[1],
      profiles[3],
    ]);
  });

  it('preserves the original profile order', () => {
    const history = [
      { id: 'swipe-B', profileId: 'B', type: 'LIKE' },
    ];

    expect(remainingDeck(profiles, history)).toEqual([
      profiles[0],
      profiles[2],
      profiles[3],
    ]);
  });

  it('returns the most recently swiped profile to the front after popSwipe', () => {
    const history = [
      { id: 'swipe-A', profileId: 'A', type: 'LIKE' },
      { id: 'swipe-B', profileId: 'B', type: 'NOPE' },
    ];

    const updatedHistory = popSwipe(history);

    expect(remainingDeck(profiles, history)).toEqual([
      profiles[2],
      profiles[3],
    ]);

    expect(remainingDeck(profiles, updatedHistory)).toEqual([
      profiles[1],
      profiles[2],
      profiles[3],
    ]);
  });

  it('returns all profiles when history is empty', () => {
    expect(remainingDeck(profiles, [])).toEqual(profiles);
  });
});

describe('classifyGesture', () => {
  it('classifies a right swipe', () => {
    expect(classifyGesture(60, 0)).toBe('right');
  });

  it('classifies a left swipe', () => {
    expect(classifyGesture(-60, 0)).toBe('left');
  });

  it('classifies an upward swipe when vertical movement is greater', () => {
    expect(classifyGesture(20, -60)).toBe('up');
  });

  it('returns null when movement is below the threshold', () => {
    expect(classifyGesture(30, 0)).toBeNull();
  });

  it('accepts movement exactly at the threshold', () => {
    expect(classifyGesture(50, 0)).toBe('right');
  });

  it('does not classify a downward swipe', () => {
    expect(classifyGesture(0, 80)).toBeNull();
  });

  it('returns null when there is no significant movement', () => {
    expect(classifyGesture(10, 10)).toBeNull();
  });

  it('accepts the exact threshold for left and up swipes', () => {
    expect(classifyGesture(-50, 0)).toBe('left');
    expect(classifyGesture(0, -50)).toBe('up');
  });

  it('returns null when horizontal and vertical movement are equal', () => {
    expect(classifyGesture(60, -60)).toBeNull();
  });

  it('respects a custom threshold', () => {
    expect(classifyGesture(60, 0, 80)).toBeNull();
    expect(classifyGesture(80, 0, 80)).toBe('right');
  });
});