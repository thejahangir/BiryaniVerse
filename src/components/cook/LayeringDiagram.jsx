import { useId, useState } from 'react';
import { ChevronLeft, ChevronRight, Layers } from 'lucide-react';

const TONES = {
  meat: '#8A3F1F',
  herb: '#4F7A3A',
  rice: '#F4EAD5',
  saffron: '#E89B2F',
  stock: '#A9CAD8',
  potato: '#DDAE4F',
  seal: '#D2B183',
};

// Pot interior runs from y=TOP to y=BOTTOM inside the handi outline.
const TOP = 62;
const BOTTOM = 182;
const POT_PATH =
  'M62 52 C62 64 40 76 34 104 C28 134 40 170 70 184 C92 194 128 194 150 184 C180 170 192 134 186 104 C180 76 158 64 158 52 Z';

/**
 * Cross-section of the pot that fills layer by layer, bottom up.
 * Pass `filled` and `onFilledChange` to control it; otherwise it keeps its
 * own state. The last layer, if it is the seal, is drawn as the lid.
 */
export default function LayeringDiagram({ layers, filled: filledProp, onFilledChange, title = 'Layer the pot' }) {
  const [ownFilled, setOwnFilled] = useState(layers.length);
  const filled = filledProp ?? ownFilled;
  const setFilled = (n) => {
    const next = Math.max(0, Math.min(layers.length, n));
    if (onFilledChange) onFilledChange(next);
    else setOwnFilled(next);
  };
  const clipId = useId();
  const riceId = useId();

  const hasSeal = layers[layers.length - 1]?.tone === 'seal';
  const bands = hasSeal ? layers.slice(0, -1) : layers;
  const bandH = (BOTTOM - TOP) / bands.length;
  const current = filled > 0 ? layers[filled - 1] : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-serif text-sm font-bold text-charcoal dark:text-cream flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-saffron" aria-hidden="true" />
          {title}
        </h4>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFilled(filled - 1)}
            disabled={filled === 0}
            aria-label="Remove top layer"
            className="p-1.5 rounded-lg border border-sand dark:border-umber text-charcoal dark:text-cream disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-bold tabular-nums text-taupe-600 dark:text-taupe-300 w-10 text-center">
            {filled}/{layers.length}
          </span>
          <button
            type="button"
            onClick={() => setFilled(filled + 1)}
            disabled={filled === layers.length}
            aria-label="Add next layer"
            className="p-1.5 rounded-lg bg-saffron text-white disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <svg viewBox="0 0 220 200" className="w-36 sm:w-40 h-auto shrink-0" role="img" aria-label={`Pot with ${filled} of ${layers.length} layers`}>
          <defs>
            <clipPath id={clipId}>
              <path d={POT_PATH} />
            </clipPath>
            <pattern id={riceId} width="9" height="6" patternUnits="userSpaceOnUse">
              <rect width="9" height="6" fill={TONES.rice} />
              <rect x="1" y="2" width="5" height="1.6" rx="0.8" fill="#E3D3B4" />
            </pattern>
          </defs>
          <path d={POT_PATH} className="fill-cream dark:fill-espresso" />
          <g clipPath={`url(#${clipId})`}>
            {bands.map((layer, i) => {
              const y = BOTTOM - (i + 1) * bandH;
              const shown = i < filled;
              return (
                <rect
                  key={layer.id}
                  x="20"
                  y={y}
                  width="180"
                  height={bandH + 0.5}
                  fill={layer.tone === 'rice' ? `url(#${riceId})` : TONES[layer.tone]}
                  style={{
                    opacity: shown ? 1 : 0,
                    transform: shown ? 'none' : 'translateY(-14px)',
                    transition: 'opacity 350ms ease, transform 350ms ease',
                  }}
                />
              );
            })}
          </g>
          <path d={POT_PATH} fill="none" className="stroke-taupe-500 dark:stroke-taupe-400" strokeWidth="3" />
          {/* Lid, with the dough seal once it is applied */}
          <rect x="52" y="40" width="116" height="10" rx="5" className="fill-taupe-400" />
          {hasSeal && (
            <rect
              x="50"
              y="47"
              width="120"
              height="7"
              rx="3.5"
              fill={TONES.seal}
              style={{ opacity: filled === layers.length ? 1 : 0, transition: 'opacity 350ms ease' }}
            />
          )}
          <rect x="100" y="32" width="20" height="9" rx="3" className="fill-taupe-500 dark:fill-taupe-300" />
        </svg>

        <ol className="flex-1 min-w-0 flex flex-col-reverse gap-1 text-[11px]">
          {layers.map((layer, i) => {
            const shown = i < filled;
            const isCurrent = i === filled - 1;
            return (
              <li key={layer.id}>
                <button
                  type="button"
                  onClick={() => setFilled(i + 1)}
                  className={`w-full flex items-center gap-1.5 text-left px-1.5 py-0.5 rounded-md cursor-pointer ${
                    isCurrent ? 'bg-saffron/15 font-bold text-charcoal dark:text-cream' : shown ? 'text-charcoal dark:text-cream' : 'text-taupe-450 dark:text-taupe-400'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-sm shrink-0 border border-black/10"
                    style={{ background: TONES[layer.tone], opacity: shown ? 1 : 0.35 }}
                  />
                  <span className="tabular-nums w-3 shrink-0">{i + 1}</span>
                  <span className="truncate">{layer.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      {current && (
        <p className="sr-only" aria-live="polite">
          Layer {filled}: {current.label}
        </p>
      )}
    </div>
  );
}
