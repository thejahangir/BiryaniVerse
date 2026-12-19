import { CheckCircle2, Eye } from 'lucide-react';
import { DONENESS_GUIDES, targetStages } from '../../data/doneness';

function RiceGrain({ stage }) {
  // A grain cross-section: the white core shrinks as the rice cooks.
  return (
    <svg viewBox="0 0 48 24" className="w-12 h-6 shrink-0" aria-hidden="true">
      <ellipse cx="24" cy="12" rx="22" ry="9" fill={stage.color} stroke={stage.ring} strokeWidth="1.5" />
      {stage.core > 0 && <ellipse cx="24" cy="12" rx={22 * stage.core} ry={9 * stage.core} fill="#FFFFFF" stroke="#E8E0D0" strokeWidth="0.8" />}
    </svg>
  );
}

/** Colour or texture scale for one cook step, with the target stage marked. */
export default function DonenessGuide({ spec, large = false }) {
  const guide = spec && DONENESS_GUIDES[spec.type];
  if (!guide) return null;
  const targets = targetStages(spec);

  return (
    <div className={`rounded-xl border border-sand dark:border-umber bg-cream/70 dark:bg-espresso/70 ${large ? 'p-4' : 'p-3'} space-y-2`}>
      <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 text-sm">
        <Eye className="w-3.5 h-3.5 text-saffron" aria-hidden="true" />
        {guide.title}
      </p>

      {guide.stages ? (
        <ul className="space-y-1">
          {guide.stages.map((stage) => {
            const isTarget = targets.includes(stage.id);
            return (
              <li
                key={stage.id}
                className={`flex items-center gap-3 p-2 rounded-lg ${
                  isTarget ? 'bg-leaf/12 ring-2 ring-leaf' : ''
                }`}
              >
                {spec.type === 'rice' ? (
                  <RiceGrain stage={stage} />
                ) : (
                  <span
                    aria-hidden="true"
                    className={`${large ? 'w-12 h-12' : 'w-8 h-8'} shrink-0 rounded-full border border-black/10 shadow-inner`}
                    style={{ background: stage.color }}
                  />
                )}
                <span className="text-sm leading-snug text-taupe-600 dark:text-taupe-300">
                  <strong className="block text-charcoal dark:text-cream">{stage.label}</strong>
                  {isTarget && <span className="sr-only"> (target)</span>}
                  {stage.note}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="space-y-1">
          {guide.checks.map((check) => (
            <li key={check} className="flex items-start gap-1.5 text-charcoal dark:text-cream text-sm">
              <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 text-leaf dark:text-leaf-light shrink-0" aria-hidden="true" />
              {check}
            </li>
          ))}
        </ul>
      )}
      <p className="text-taupe-600 dark:text-taupe-300 text-sm">{guide.hint}</p>
    </div>
  );
}
