import { createContext, useContext, useRef } from 'react';
import { usePresence } from '../hooks/usePresence';

const MotionContext = createContext('open');

/** 'open' or 'closing'. Put it on a window's outer element as `data-motion`. */
export const useMotionState = () => useContext(MotionContext);

/** The children as they last looked while open, so a closing window keeps its content. */
function useLastOpen(show, state, children) {
  const last = useRef(children);
  if (show) last.current = children;
  return state === 'closing' ? last.current : children;
}

/**
 * Wrap a window or drawer that renders nothing when closed. It stays mounted as
 * it was for a moment after `show` turns false, so its closing animation
 * (the `anim-*` classes in index.css) can play.
 */
export default function Presence({ show, children }) {
  const state = usePresence(show);
  const content = useLastOpen(show, state, children);
  return <MotionContext.Provider value={state}>{content}</MotionContext.Provider>;
}

/** A small box (suggestions, short message) that animates in and out on its own. */
export function Reveal({ show, children, ...props }) {
  const state = usePresence(show);
  const content = useLastOpen(show, state, children);
  if (state === 'closed') return null;
  return (
    <div {...props} data-motion={state}>
      {content}
    </div>
  );
}
