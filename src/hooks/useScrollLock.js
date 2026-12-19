import { useEffect } from 'react';

// Counted, because one window can still be closing while the next one opens.
let locks = 0;

/** Stops the page behind from scrolling while `active`. */
export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined;
    const { body, documentElement } = document;
    if (locks === 0) {
      // Fill the space of the hidden scrollbar so the page does not shift sideways
      const bar = window.innerWidth - documentElement.clientWidth;
      if (bar > 0) body.style.paddingRight = `${bar}px`;
      body.style.overflow = 'hidden';
    }
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0) {
        body.style.overflow = '';
        body.style.paddingRight = '';
      }
    };
  }, [active]);
}
