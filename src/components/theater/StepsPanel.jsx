import SteadyClock from '../SteadyClock';
import { Check, Eye, Layers, Pause, Play, RotateCcw } from 'lucide-react';
import { formatDuration } from '../../data/cookPlan';
import DonenessGuide from '../cook/DonenessGuide';
import LayeringDiagram from '../cook/LayeringDiagram';

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function StepTimer({ step, remaining, running, onToggle, onReset }) {
  const finished = remaining === 0;
  return (
    <div
      className={`inline-flex items-center gap-1 pl-3 pr-1 py-1 rounded-full border ${
        finished
          ? 'bg-leaf/12 border-leaf'
          : running
            ? 'bg-saffron/12 border-saffron'
            : 'bg-cream dark:bg-espresso border-sand dark:border-umber'
      }`}
    >
      <span role="timer" className="text-sm font-bold tabular-nums text-charcoal dark:text-cream mr-1">
        {finished ? 'Done' : <SteadyClock time={formatClock(remaining)} />}
      </span>
      <button
        type="button"
        onClick={onToggle}
        disabled={finished}
        aria-label={`${running ? 'Pause' : 'Start'} timer: ${step.title}`}
        className="w-7 h-7 rounded-full bg-saffron text-white flex items-center justify-center hover:bg-saffron-hover disabled:opacity-40 cursor-pointer disabled:cursor-default"
      >
        {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white ml-px" />}
      </button>
      <button
        type="button"
        onClick={onReset}
        aria-label={`Reset timer: ${step.title}`}
        className="w-7 h-7 rounded-full text-taupe-600 dark:text-taupe-300 hover:text-charcoal dark:hover:text-cream flex items-center justify-center cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

/**
 * The whole method as one numbered list. Timers, the layering diagram and
 * doneness guides sit inside the step they belong to.
 */
export default function StepsPanel({ plan, timers, runningId, onToggleTimer, onResetTimer, doneSteps, onToggleDone }) {
  return (
    <ol className="space-y-2.5">
      {plan.steps.map((step, i) => {
        const done = doneSteps.includes(step.id);
        const remaining = timers[step.id] ?? step.timerSeconds;
        return (
          <li
            key={step.id}
            className={`flex gap-3 p-3 rounded-2xl border transition-colors ${
              done
                ? 'bg-leaf/6 border-leaf/30'
                : runningId === step.id
                  ? 'bg-white dark:bg-charcoal border-saffron'
                  : 'bg-white dark:bg-charcoal border-sand dark:border-umber'
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleDone(step.id)}
              aria-pressed={done}
              aria-label={done ? `Step ${i + 1} done. Tap to undo` : `Tap when step ${i + 1} is done`}
              className={`w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center text-sm font-bold cursor-pointer transition-colors ${
                done
                  ? 'bg-leaf border-leaf text-white'
                  : 'border-saffron text-saffron-ink dark:text-saffron hover:bg-saffron/10'
              }`}
            >
              {done ? <Check className="w-4 h-4" /> : i + 1}
            </button>

            <div className="min-w-0 flex-1 space-y-2">
              <div>
                <h4
                  className={`text-sm font-bold leading-snug ${
                    done ? 'text-taupe-500 line-through' : 'text-charcoal dark:text-cream'
                  }`}
                >
                  {step.title}
                </h4>
                <p className="text-[11px] font-semibold text-taupe-500 dark:text-taupe-400">
                  {formatDuration(step.minutes)}
                  {step.parallel ? ' · do this at the same time' : step.passive ? ' · just wait' : ''}
                </p>
                {!done && (
                  <p className="text-xs text-taupe-700 dark:text-taupe-200 leading-relaxed mt-1">{step.detail}</p>
                )}
              </div>

              {!done && step.timerSeconds && (
                <StepTimer
                  step={step}
                  remaining={remaining}
                  running={runningId === step.id}
                  onToggle={() => onToggleTimer(step)}
                  onReset={() => onResetTimer(step)}
                />
              )}

              {!done && step.layering && (
                <details className="group rounded-xl border border-sand dark:border-umber bg-cream/60 dark:bg-espresso/60" open={step.id === 'layer'}>
                  <summary className="list-none cursor-pointer flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-saffron-ink dark:text-saffron">
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="group-open:hidden">See how to layer the pot</span>
                    <span className="hidden group-open:inline">Hide the layers</span>
                  </summary>
                  <div className="px-3 pb-3">
                    <LayeringDiagram layers={plan.layers} title="From the bottom up" />
                  </div>
                </details>
              )}

              {!done && step.doneness && (
                <details className="group">
                  <summary className="list-none cursor-pointer inline-flex items-center gap-1.5 text-xs font-bold text-saffron-ink dark:text-saffron">
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="group-open:hidden">How do I know it's ready?</span>
                    <span className="hidden group-open:inline">Hide the guide</span>
                  </summary>
                  <div className="mt-2">
                    <DonenessGuide spec={step.doneness} />
                  </div>
                </details>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
