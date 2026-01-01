/**
 * Touch Interactions Hook
 *
 * Provides enhanced touch gesture support for mobile devices
 */

import { useCallback, useRef, TouchEvent } from 'react';

interface TouchHandlers {
  onTouchStart: (e: TouchEvent) => void;
  onTouchMove: (e: TouchEvent) => void;
  onTouchEnd: (e: TouchEvent) => void;
}

interface SwipeCallbacks {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
}

export const useSwipe = ({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  threshold = 50,
}: SwipeCallbacks): TouchHandlers => {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const touchEnd = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = useCallback((e: TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    };
  }, []);

  const onTouchMove = useCallback((e: TouchEvent) => {
    touchEnd.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    };
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!touchStart.current || !touchEnd.current) return;

    const deltaX = touchStart.current.x - touchEnd.current.x;
    const deltaY = touchStart.current.y - touchEnd.current.y;

    const isHorizontalSwipe = Math.abs(deltaX) > Math.abs(deltaY);

    if (isHorizontalSwipe) {
      if (deltaX > threshold && onSwipeLeft) {
        onSwipeLeft();
      } else if (deltaX < -threshold && onSwipeRight) {
        onSwipeRight();
      }
    } else {
      if (deltaY > threshold && onSwipeUp) {
        onSwipeUp();
      } else if (deltaY < -threshold && onSwipeDown) {
        onSwipeDown();
      }
    }

    touchStart.current = null;
    touchEnd.current = null;
  }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, threshold]);

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  };
};

interface LongPressOptions {
  onLongPress: () => void;
  delay?: number;
}

export const useLongPress = ({ onLongPress, delay = 500 }: LongPressOptions) => {
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);

  const start = useCallback(
    (e: TouchEvent) => {
      touchStartPos.current = {
        x: e.targetTouches[0].clientX,
        y: e.targetTouches[0].clientY,
      };

      timeout.current = setTimeout(() => {
        onLongPress();
        // Haptic feedback if available
        if (navigator.vibrate) {
          navigator.vibrate(50);
        }
      }, delay);
    },
    [onLongPress, delay]
  );

  const clear = useCallback((e: TouchEvent) => {
    if (timeout.current) {
      clearTimeout(timeout.current);
      timeout.current = null;
    }

    // If touch moved significantly, cancel long press
    if (touchStartPos.current && e.changedTouches[0]) {
      const deltaX = Math.abs(touchStartPos.current.x - e.changedTouches[0].clientX);
      const deltaY = Math.abs(touchStartPos.current.y - e.changedTouches[0].clientY);

      if (deltaX > 10 || deltaY > 10) {
        if (timeout.current) {
          clearTimeout(timeout.current);
          timeout.current = null;
        }
      }
    }

    touchStartPos.current = null;
  }, []);

  return {
    onTouchStart: start,
    onTouchEnd: clear,
    onTouchMove: clear,
  };
};

/**
 * Check if the device supports touch
 */
export const isTouchDevice = (): boolean => {
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    // @ts-expect-error - msMaxTouchPoints is IE specific
    navigator.msMaxTouchPoints > 0
  );
};

/**
 * Prevent default iOS bounce/pull-to-refresh behavior
 */
export const preventBounce = () => {
  if (!isTouchDevice()) return;

  document.body.addEventListener(
    'touchmove',
    (e: Event) => {
      if ((e.target as HTMLElement).closest('.scrollable')) return;
      e.preventDefault();
    },
    { passive: false }
  );
};

export default {
  useSwipe,
  useLongPress,
  isTouchDevice,
  preventBounce,
};
