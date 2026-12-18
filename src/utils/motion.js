/** True when the visitor has asked their OS/browser to minimise motion. */
export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  );
}

/** 'auto' (instant) for reduced-motion visitors, otherwise 'smooth'. */
export function scrollBehavior() {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}
