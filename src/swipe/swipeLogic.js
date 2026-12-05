export const DIRECTION_TO_ACTION = {
  right: 'LIKE',
  left: 'NOPE',
  up: 'PASS',
};

export function pushSwipe(history, entry) {
  return [...history, entry];
}

export function popSwipe(history) {
  return history.slice(0, -1);
}

export function scoreOf(history) {
  return history.reduce(
    (acc, action) => (action.type === 'LIKE' ? acc + 10 : acc - 5),
    0
  );
}

export function remainingDeck(profiles, history) {
  const swipedProfileIds = new Set(
    history.map((action) => action.profileId)
  );

  return profiles.filter(
    (profile) => !swipedProfileIds.has(profile._id)
  );
}

export function classifyGesture(dx, dy, threshold = 50) {
  if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'right' : 'left';
  }

  if (dy <= -threshold && Math.abs(dy) > Math.abs(dx)) {
    return 'up';
  }

  return null;
}
