import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  pushSwipe,
  popSwipe,
  scoreOf,
  remainingDeck,
} from './swipeLogic.js';

export function useSwipeDeck() {
  const [profiles, setProfiles] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  // true chỉ khi tải hồ sơ + lịch sử thành công (phân biệt "hết thẻ" với "tải lỗi").
  const [loaded, setLoaded] = useState(false);

  // Khóa đồng bộ để ngăn swipe/undo chồng request.
  const requestInFlight = useRef(false);

  // Chỉ tính từ history, không lưu score hoặc current profile riêng.
  const score = useMemo(() => scoreOf(history), [history]);

  const remainingProfiles = useMemo(
    () => remainingDeck(profiles, history),
    [profiles, history]
  );

  const currentProfile = remainingProfiles[0] ?? null;

  useEffect(() => {
    const controller = new AbortController();

    async function loadDeck() {
      try {
        const [profilesResponse, swipesResponse] = await Promise.all([
          fetch('/api/profiles', { signal: controller.signal }),
          fetch('/api/swipes', { signal: controller.signal }),
        ]);

        if (!profilesResponse.ok) {
          throw new Error('Failed to load profiles');
        }

        if (!swipesResponse.ok) {
          throw new Error('Failed to load swipe history');
        }

        const [profilesData, swipesData] = await Promise.all([
          profilesResponse.json(),
          swipesResponse.json(),
        ]);

        if (controller.signal.aborted) return;

        setProfiles(profilesData);

        setHistory(
          swipesData.map((swipe) => ({
            id: swipe._id,
            profileId: swipe.profileId,
            type: swipe.action,
          }))
        );

        setLoaded(true);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted || err.name === 'AbortError') {
          return;
        }

        setError(err.message || 'Failed to load swipe deck');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDeck();

    return () => {
      controller.abort();
    };
  }, []);

  const swipe = useCallback(
    async (action) => {
      if (requestInFlight.current || !currentProfile || loading) {
        return;
      }

      requestInFlight.current = true;
      setError(null);

      try {
        const response = await fetch('/api/swipe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            profileId: currentProfile._id,
            action,
          }),
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(result.error || 'Failed to create swipe');
        }

        const entry = {
          id: result._id,
          profileId: result.profileId,
          type: result.action,
        };

        setHistory((currentHistory) =>
          pushSwipe(currentHistory, entry)
        );
      } catch (err) {
        setError(err.message || 'Failed to create swipe');
      } finally {
        requestInFlight.current = false;
      }
    },
    [currentProfile, loading]
  );

  const undo = useCallback(async () => {
    if (requestInFlight.current || history.length === 0 || loading) {
      return;
    }

    const lastSwipe = history[history.length - 1];

    if (!lastSwipe?.id) {
      setError('Cannot undo swipe without an ID');
      return;
    }

    requestInFlight.current = true;
    setError(null);

    try {
      const response = await fetch(
        `/api/swipe/${encodeURIComponent(lastSwipe.id)}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        let message = 'Failed to delete swipe';

        try {
          const result = await response.json();
          message = result.error || message;
        } catch {
          // Response không có JSON body.
        }

        throw new Error(message);
      }

      setHistory((currentHistory) => popSwipe(currentHistory));
    } catch (err) {
      setError(err.message || 'Failed to undo swipe');
    } finally {
      requestInFlight.current = false;
    }
  }, [history, loading]);

  return {
    profiles,
    history,
    remainingProfiles,
    currentProfile,
    score,
    error,
    loading,
    loaded,
    swipe,
    undo,
  };
}