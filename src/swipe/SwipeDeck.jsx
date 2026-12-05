import { useCallback, useEffect, useRef, useState } from 'react';

import { useSwipeDeck } from './useSwipeDeck.js';

import {
  classifyGesture,
  DIRECTION_TO_ACTION,
} from './swipeLogic.js';

import './swipe.css';

export function SwipeDeck() {
  const {
    currentProfile,
    score,
    error,
    loading,
    loaded,
    swipe,
    undo,
  } = useSwipeDeck();

  const pointerStart = useRef(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleSwipe = useCallback(
    (direction) => {
      const action = DIRECTION_TO_ACTION[direction];

      if (action) {
        swipe(action);
      }
    },
    [swipe]
  );

  // Keyboard controls.
  useEffect(() => {
    function handleKeyDown(event) {
      if (
        event.target instanceof HTMLElement &&
        (
          event.target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)
        )
      ) {
        return;
      }

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault();
          handleSwipe('right');
          break;

        case 'ArrowLeft':
          event.preventDefault();
          handleSwipe('left');
          break;

        case 'ArrowUp':
          event.preventDefault();
          handleSwipe('up');
          break;

        case 'Backspace':
          event.preventDefault();
          undo();
          break;

        default:
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleSwipe, undo]);

  function handlePointerDown(event) {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }

    pointerStart.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };

    setDragOffset({ x: 0, y: 0 });

    // jsdom có thể không hỗ trợ setPointerCapture.
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Không cần pointer capture để xử lý gesture.
      }
    }
  }

  function handlePointerMove(event) {
    const start = pointerStart.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    setDragOffset({
      x: event.clientX - start.x,
      y: event.clientY - start.y,
    });
  }

  function handlePointerUp(event) {
    const start = pointerStart.current;

    // Bỏ qua pointerup nếu không có pointerdown tương ứng.
    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    pointerStart.current = null;
    setDragOffset({ x: 0, y: 0 });

    const direction = classifyGesture(dx, dy);

    if (direction) {
      handleSwipe(direction);
    }
  }

  function handlePointerCancel() {
    pointerStart.current = null;
    setDragOffset({ x: 0, y: 0 });
  }

  const cardStyle = {
    transform: `translate(${dragOffset.x * 0.25}px, ${dragOffset.y * 0.25}px) rotate(${dragOffset.x * 0.025}deg)`,
  };

  return (
    <main className="swipe-deck">
      <header className="swipe-deck__header">
        <h1>Swipe Deck</h1>
        <output aria-label="Điểm hiện tại">
          Điểm: {score}
        </output>
      </header>

      {loading ? (
        <section
          className="swipe-deck__status"
          aria-busy="true"
        >
          <p>Đang tải hồ sơ...</p>
        </section>
      ) : currentProfile ? (
        <article
          className="swipe-card"
          style={cardStyle}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <header className="swipe-card__header">
            <h2>{currentProfile.name}</h2>
            <p>{currentProfile.age}</p>
          </header>

          <p className="swipe-card__bio">
            {currentProfile.bio}
          </p>

          {Array.isArray(currentProfile.tags) &&
            currentProfile.tags.length > 0 && (
              <section
                className="swipe-card__tags"
                aria-label="Tags"
              >
                <h3>Sở thích</h3>
                <ul>
                  {currentProfile.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </section>
            )}
        </article>
      ) : loaded ? (
        <section className="swipe-deck__status">
          <p>Hết thẻ</p>
        </section>
      ) : null}

      {error && (
        <p className="swipe-deck__error" role="alert">
          {error}
        </p>
      )}

      <nav
        className="swipe-deck__actions"
        aria-label="Thao tác swipe"
      >
        <button
          type="button"
          onClick={() => handleSwipe('left')}
          disabled={loading || !currentProfile}
        >
          Không thích
        </button>

        <button
          type="button"
          onClick={() => handleSwipe('up')}
          disabled={loading || !currentProfile}
        >
          Bỏ qua
        </button>

        <button
          type="button"
          onClick={() => handleSwipe('right')}
          disabled={loading || !currentProfile}
        >
          Thích
        </button>

        <button
          type="button"
          onClick={undo}
          disabled={loading}
        >
          Hoàn tác
        </button>
      </nav>
    </main>
  );
}