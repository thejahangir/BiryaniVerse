import { useEffect, useRef } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusable(container) {
  return [...container.querySelectorAll(FOCUSABLE)].filter(
    (el) => !el.closest('[inert]') && el.getClientRects().length > 0
  );
}

// Which element opened each dialog on screen, nearest first
const openers = new Map();

/**
 * Call when a dialog opens. The returned function gives focus back to whatever
 * opened it, unless another dialog has taken focus in the meantime. If the
 * opener sat in a dialog that has gone too, focus goes to that one's opener.
 */
export function rememberOpener(container) {
  const active = document.activeElement;
  const chain = [active];
  openers.forEach((list, dialog) => dialog.contains(active) && chain.push(...list));
  openers.set(container, chain);
  return () => {
    openers.delete(container);
    const now = document.activeElement;
    if (now && now !== document.body && !container.contains(now)) return;
    chain
      .find((el) => el instanceof HTMLElement && el !== document.body && el.isConnected && !el.closest('[inert]'))
      ?.focus({ preventScroll: true });
  };
}

/**
 * Keyboard behaviour for modals and drawers:
 * - moves focus into the dialog when it opens (or to `initialFocusRef`)
 * - keeps Tab / Shift+Tab cycling inside it
 * - optionally closes on Escape (most dialogs already handle Escape)
 * - returns focus to whatever opened it when it closes
 */
export function useDialog({ isOpen, onClose, containerRef, initialFocusRef, closeOnEscape = false }) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    const returnFocus = rememberOpener(container);

    // Focus once React has committed (inert removed, panel rendered).
    const timer = setTimeout(() => {
      if (container.contains(document.activeElement)) return;
      const target = initialFocusRef?.current || getFocusable(container)[0] || container;
      if (target === container && !container.hasAttribute('tabindex')) {
        container.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && closeOnEscape) {
        onCloseRef.current?.();
        return;
      }
      if (e.key !== 'Tab') return;

      const items = getFocusable(container);
      if (items.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (!container.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      returnFocus();
    };
  }, [isOpen, containerRef, initialFocusRef, closeOnEscape]);
}

/**
 * Touch swipe to dismiss a panel: 'right' for side drawers, 'down' for bottom
 * sheets. The panel follows the finger and closes past `threshold` px.
 * Vertical swipes only start when the panel's scroll area is at the top, and
 * gestures that begin inside a horizontal scroller are ignored.
 */
export function useSwipeToClose({ isOpen, onClose, panelRef, direction = 'right', threshold = 90, enabledQuery }) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const resetTimerRef = useRef(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!isOpen || !panel) return undefined;
    if (enabledQuery && !window.matchMedia(enabledQuery).matches) return undefined;

    let startX = 0;
    let startY = 0;
    let tracking = false;
    let dragging = false;
    let delta = 0;

    const scrolledFromTop = (target) => {
      for (let el = target; el && el !== panel.parentElement; el = el.parentElement) {
        if (el.scrollTop > 0) return true;
      }
      return false;
    };
    const inHorizontalScroller = (target) => {
      for (let el = target; el && el !== panel; el = el.parentElement) {
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') {
          return true;
        }
      }
      return false;
    };

    const reset = () => {
      panel.style.transition = '';
      panel.style.transform = '';
    };
    let swipedAway = false;
    clearTimeout(resetTimerRef.current);
    reset();

    const onStart = (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      delta = 0;
      dragging = false;
      tracking =
        direction === 'right'
          ? !inHorizontalScroller(e.target)
          : !scrolledFromTop(e.target);
    };

    const onMove = (e) => {
      if (!tracking) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      const primary = direction === 'right' ? dx : dy;
      const cross = direction === 'right' ? dy : dx;

      if (!dragging) {
        if (Math.abs(primary) < 10 && Math.abs(cross) < 10) return;
        // Only take over clear swipes in the closing direction.
        if (primary <= 0 || Math.abs(primary) < Math.abs(cross) * 1.5) {
          tracking = false;
          return;
        }
        dragging = true;
        panel.style.transition = 'none';
      }

      delta = Math.max(0, primary);
      panel.style.transform =
        direction === 'right' ? `translateX(${delta}px)` : `translateY(${delta}px)`;
      if (e.cancelable) e.preventDefault();
    };

    const onEnd = () => {
      if (!dragging) {
        tracking = false;
        return;
      }
      const shouldClose = delta > threshold;
      tracking = false;
      dragging = false;
      if (shouldClose) {
        // Leave the panel under the finger; it slides away from there
        swipedAway = true;
        panel.style.transition = '';
        onCloseRef.current?.();
      } else {
        panel.style.transition = 'transform 200ms ease-out';
        panel.style.transform = '';
      }
    };

    panel.addEventListener('touchstart', onStart, { passive: true });
    panel.addEventListener('touchmove', onMove, { passive: false });
    panel.addEventListener('touchend', onEnd);
    panel.addEventListener('touchcancel', onEnd);
    return () => {
      panel.removeEventListener('touchstart', onStart);
      panel.removeEventListener('touchmove', onMove);
      panel.removeEventListener('touchend', onEnd);
      panel.removeEventListener('touchcancel', onEnd);
      if (swipedAway) resetTimerRef.current = setTimeout(reset, 320);
      else reset();
    };
  }, [isOpen, panelRef, direction, threshold, enabledQuery]);
}
