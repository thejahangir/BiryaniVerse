// A visual identity per region: an accent colour (with a lighter twin for
// dark mode) and a small repeating pattern drawn from the region's craft.

const svg = (body, size = 24) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>${body}</svg>`
  )}")`;

const PATTERNS = {
  // Hyderabad: strings of pearls
  pearls: (c) =>
    svg(
      `<circle cx='6' cy='6' r='2.2' fill='${c}'/><circle cx='18' cy='18' r='2.2' fill='${c}'/><circle cx='18' cy='6' r='1' fill='${c}'/><circle cx='6' cy='18' r='1' fill='${c}'/>`
    ),
  // Lucknow: chikankari flower
  chikan: (c) =>
    svg(
      `<g fill='none' stroke='${c}' stroke-width='1.1'><circle cx='12' cy='12' r='2'/><path d='M12 4.5v3M12 16.5v3M4.5 12h3M16.5 12h3M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2'/></g>`
    ),
  // Kolkata: terracotta temple tiles
  terracotta: (c) =>
    svg(
      `<g fill='none' stroke='${c}' stroke-width='1.2'><rect x='2' y='2' width='20' height='20' rx='2'/><path d='M12 5l7 7-7 7-7-7z'/></g>`
    ),
  // Malabar: banana-leaf veins
  leaf: (c) =>
    svg(
      `<g fill='none' stroke='${c}' stroke-width='1.1'><path d='M0 12h24'/><path d='M4 12l4-6M10 12l4-6M16 12l4-6M4 12l4 6M10 12l4 6M16 12l4 6'/></g>`
    ),
  // Bengaluru: woven areca-leaf donne
  weave: (c) =>
    svg(
      `<g fill='none' stroke='${c}' stroke-width='1.2'><path d='M0 6h24M0 18h24'/><path d='M6 0v6M18 6v12M6 18v6'/></g>`
    ),
  // Ambur / Dindigul: kolam dots and loops
  kolam: (c) =>
    svg(
      `<g fill='${c}'><circle cx='6' cy='6' r='1.3'/><circle cx='18' cy='6' r='1.3'/><circle cx='6' cy='18' r='1.3'/><circle cx='18' cy='18' r='1.3'/></g><path d='M12 3c5 4 5 14 0 18c-5-4-5-14 0-18z' fill='none' stroke='${c}' stroke-width='1'/>`
    ),
  // Mughlai: jaali lattice
  jaali: (c) =>
    svg(
      `<g fill='none' stroke='${c}' stroke-width='1.1'><path d='M12 0l12 12-12 12L0 12z'/><circle cx='12' cy='12' r='3.5'/></g>`
    ),
  // Other: saffron threads
  threads: (c) =>
    svg(`<g stroke='${c}' stroke-width='1.2' stroke-linecap='round'><path d='M5 19l5-14M14 21l5-14'/></g>`),
};

export const REGION_THEMES = {
  Hyderabadi: { accent: '#6B4C9A', accentDark: '#B9A0E0', pattern: 'pearls', motif: 'Nizami pearl' },
  Lucknowi: { accent: '#4F7F7B', accentDark: '#94C7C1', pattern: 'chikan', motif: 'Chikankari' },
  Kolkata: { accent: '#B0502C', accentDark: '#E8957A', pattern: 'terracotta', motif: 'Terracotta tile' },
  Malabar: { accent: '#3D7A3A', accentDark: '#8FCB8A', pattern: 'leaf', motif: 'Banana leaf' },
  Donne: { accent: '#7A7A22', accentDark: '#C9C978', pattern: 'weave', motif: 'Areca-leaf weave' },
  'Ambur / Dindigul': { accent: '#A8322D', accentDark: '#EC8B84', pattern: 'kolam', motif: 'Kolam' },
  Mughlai: { accent: '#8C2F45', accentDark: '#E290A3', pattern: 'jaali', motif: 'Jaali lattice' },
  Other: { accent: '#A35707', accentDark: '#E58A22', pattern: 'threads', motif: 'Saffron threads' },
};

export function getRegionTheme(region) {
  return REGION_THEMES[region] || REGION_THEMES.Other;
}

/** CSS background-image for a region's pattern in the given colour. */
export function regionPattern(region, color) {
  const theme = getRegionTheme(region);
  return PATTERNS[theme.pattern](color || theme.accent);
}

/**
 * Inline style that exposes the region colours as CSS variables, for
 * classes like text-(--region) and dark:text-(--region-dark).
 */
export function regionVars(region) {
  const theme = getRegionTheme(region);
  return { '--region': theme.accent, '--region-dark': theme.accentDark };
}
