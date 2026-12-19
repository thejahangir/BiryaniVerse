import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

/**
 * Keeps something on screen just long enough to animate away.
 * Returns 'open', 'closing' (for `ms` after `open` turns false) or 'closed'.
 */
export function usePresence(open, ms = 220) {
  const [wasOpen, setWasOpen] = useState(open);
  const [leaving, setLeaving] = useState(false);

  if (wasOpen !== open) {
    setWasOpen(open);
    setLeaving(!open && !prefersReducedMotion());
  }

  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => setLeaving(false), ms);
    return () => clearTimeout(timer);
  }, [leaving, ms]);

  if (open) return 'open';
  return leaving ? 'closing' : 'closed';
}
