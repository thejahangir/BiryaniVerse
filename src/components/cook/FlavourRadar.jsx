import { FLAVOUR_AXES } from '../../utils/flavourProfile';

function point(i, value, r, c) {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / FLAVOUR_AXES.length;
  const dist = (value / 5) * r;
  return [c + Math.cos(angle) * dist, c + Math.sin(angle) * dist];
}

/**
 * Five-axis flavour chart. `compact` draws only the shape (for cards);
 * otherwise axis labels are drawn around it. `compare` overlays a second
 * profile as a dashed outline.
 */
export default function FlavourRadar({ profile, compare, size = 160, compact = false, className = '' }) {
  if (!profile) return null;
  const pad = compact ? 2 : 30;
  const r = size / 2 - pad;
  const c = size / 2;
  const shape = (p) =>
    FLAVOUR_AXES.map((a, i) => point(i, p[a.key], r, c).join(',')).join(' ');
  const summary = FLAVOUR_AXES.map((a) => `${a.label} ${Math.round(profile[a.key])} of 5`).join(', ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      role="img"
      aria-label={`Flavour profile: ${summary}`}
      className={`shrink-0 overflow-visible ${className}`}
    >
      {[1, 2, 3, 4, 5].map((ring) => (
        <polygon
          key={ring}
          points={FLAVOUR_AXES.map((_, i) => point(i, ring, r, c).join(',')).join(' ')}
          fill="none"
          className="stroke-sand dark:stroke-umber-light"
          strokeWidth={ring === 5 ? 1 : 0.6}
        />
      ))}
      {!compact &&
        FLAVOUR_AXES.map((_, i) => {
          const [x, y] = point(i, 5, r, c);
          return (
            <line key={i} x1={c} y1={c} x2={x} y2={y} className="stroke-sand dark:stroke-umber-light" strokeWidth="0.6" />
          );
        })}
      {compare && (
        <polygon
          points={shape(compare)}
          fill="none"
          className="stroke-leaf dark:stroke-leaf-light"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
      )}
      <polygon
        points={shape(profile)}
        className="fill-saffron/30 stroke-saffron"
        strokeWidth={compact ? 1.4 : 2}
        strokeLinejoin="round"
      />
      {!compact &&
        FLAVOUR_AXES.map((a, i) => {
          const [x, y] = point(i, 6.3, r, c);
          return (
            <text
              key={a.key}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-taupe-600 dark:fill-taupe-300 text-[10px] font-semibold"
            >
              {a.label}
            </text>
          );
        })}
    </svg>
  );
}
