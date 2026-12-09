import { useEffect, useState } from 'react';
import { Check, Egg, Pause, Play, RotateCcw, Sunrise, Timer } from 'lucide-react';

function playTimerChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.45);
    });
  } catch {
    // Ignore Web Audio blocks
  }
}

function formatTimerClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const PATHS = {
  resteam: {
    id: 'resteam',
    title: 'Re-steam the pot',
    summary: 'Wake yesterday’s rice without drying the grains.',
    seconds: 8 * 60,
    restLabel: 'Rest with the lid on',
    restSeconds: 3 * 60,
    steps: [
      'Leave the biryani unstirred. Sprinkle 2 tbsp warm water or milk around the inner edge of the pot.',
      'Dot 1 tsp ghee over the top.',
      'Seal the lid and set the pot on a hot tawa at the lowest flame.',
      'When the timer ends, keep the lid on for the rest. Then fluff once from the sides.',
    ],
  },
  topup: {
    id: 'topup',
    title: 'Egg or keema top-up',
    summary: 'A fresh layer on top of the leftover pot. Do not stir it through.',
    seconds: 10 * 60,
    restLabel: 'Rest before folding',
    restSeconds: 2 * 60,
    steps: [
      'Warm 1 tbsp ghee. Cook the egg or keema with a pinch of chilli and salt until just done.',
      'Spread the leftover biryani in the pot and lay the topping on the surface.',
      'Seal and dum on a low tawa. Fold once after the rest, only if you want it mixed.',
    ],
  },
};

export default function NextDayDumPanel({ recipeName }) {
  const [pathId, setPathId] = useState(null);
  const [topping, setTopping] = useState('egg');
  const [checked, setChecked] = useState({});
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState('dum');

  const path = pathId ? PATHS[pathId] : null;
  const phaseSeconds = path ? (phase === 'rest' ? path.restSeconds : path.seconds) : 0;

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          setRunning(false);
          playTimerChime();
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const choosePath = (id) => {
    setPathId(id);
    setChecked({});
    setRunning(false);
    setPhase('dum');
    setRemaining(PATHS[id].seconds);
  };

  const startRest = () => {
    if (!path) return;
    setPhase('rest');
    setRemaining(path.restSeconds);
    setRunning(true);
  };

  return (
    <div className="space-y-4">
      <div>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#477447] dark:text-[#8CCF8C]">
          <Sunrise className="w-3 h-3" />
          Next-day dum
        </span>
        <h3 className="font-serif text-lg font-bold text-[#24211E] dark:text-[#FFF8ED] leading-snug">
          {recipeName ? `Leftover ${recipeName}` : 'Leftover biryani'}
        </h3>
        <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D] mt-0.5">
          Reheat what is left in the pot, or give it a fresh top layer.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {Object.values(PATHS).map((item) => {
          const active = pathId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => choosePath(item.id)}
              className={`text-left p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                active
                  ? 'bg-[#E58A22]/10 border-[#E58A22]'
                  : 'bg-white dark:bg-[#24211E] border-[#EADFCF] dark:border-[#352F29] hover:border-[#E58A22]'
              }`}
            >
              <span className="block text-sm font-bold text-[#24211E] dark:text-[#FFF8ED]">
                {item.title}
              </span>
              <span className="block text-xs text-[#6E645A] dark:text-[#B5AA9D] mt-0.5">
                {item.summary}
              </span>
            </button>
          );
        })}
      </div>

      {path && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] space-y-3">
          {path.id === 'topup' && (
            <div className="flex gap-1.5">
              {[
                { id: 'egg', label: '2 eggs' },
                { id: 'keema', label: '150 g keema' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTopping(option.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    topping === option.id
                      ? 'bg-[#24211E] text-[#FFF8ED] dark:bg-[#E58A22]'
                      : 'bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED]'
                  }`}
                >
                  <Egg className="w-3.5 h-3.5" />
                  {option.label}
                </button>
              ))}
            </div>
          )}

          {path.id === 'topup' && (
            <p className="text-xs text-[#5C534A] dark:text-[#CFC5B9]">
              {topping === 'egg'
                ? 'Scramble or fry the eggs in the ghee so they stay in soft pieces on top of the rice.'
                : 'Brown the keema in the ghee with the chilli until it loses its raw smell, then lay it on the rice.'}
            </p>
          )}

          <ol className="space-y-1.5">
            {path.steps.map((step, idx) => {
              const done = Boolean(checked[idx]);
              return (
                <li key={step}>
                  <button
                    type="button"
                    onClick={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    className={`w-full flex items-start gap-2 text-left p-1.5 rounded-xl text-xs cursor-pointer ${
                      done ? 'opacity-65' : 'hover:bg-[#FFF8ED] dark:hover:bg-[#181512]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border ${
                        done
                          ? 'bg-[#477447] border-[#477447] text-white'
                          : 'border-[#CBBBA6] dark:border-[#4A423A]'
                      }`}
                    >
                      {done && <Check className="w-2.5 h-2.5" />}
                    </span>
                    <span
                      className={
                        done
                          ? 'line-through text-[#85796D]'
                          : 'text-[#24211E] dark:text-[#FFF8ED] leading-relaxed'
                      }
                    >
                      {step}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div
            className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
              remaining === 0 && phase === 'dum'
                ? 'bg-[#477447]/15 border-[#477447]'
                : running
                  ? 'bg-[#E58A22]/10 border-[#E58A22]'
                  : 'bg-[#FFF8ED] dark:bg-[#181512] border-[#EADFCF] dark:border-[#352F29]'
            }`}
          >
            <div>
              <span className="text-xs font-bold text-[#24211E] dark:text-[#FFF8ED] flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-[#E58A22]" />
                {phase === 'rest' ? path.restLabel : 'Low tawa dum'}
              </span>
              <span className="text-[11px] text-[#6E645A] dark:text-[#B5AA9D] block">
                {remaining === 0
                  ? phase === 'rest'
                    ? 'Open the lid and serve.'
                    : 'Dum is done. Rest before you open it.'
                  : 'Lowest flame. Keep the seal on.'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tabular-nums text-[#24211E] dark:text-[#FFF8ED]">
                {formatTimerClock(remaining)}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (remaining === 0) {
                    setRemaining(phase === 'rest' ? path.restSeconds : path.seconds);
                    setRunning(true);
                    return;
                  }
                  setRunning((value) => !value);
                }}
                aria-label={running ? 'Pause timer' : 'Start timer'}
                className="p-1.5 rounded-lg bg-[#E58A22] text-white hover:bg-[#CF7816] cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setPhase('dum');
                  setRemaining(path.seconds);
                }}
                aria-label="Reset timer"
                className="p-1.5 rounded-lg bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] text-[#6E645A] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {remaining === 0 && phase === 'dum' && (
            <button
              type="button"
              onClick={startRest}
              className="w-full px-3 py-2 rounded-full text-xs font-bold bg-[#477447] text-white cursor-pointer"
            >
              Start {formatTimerClock(path.restSeconds)} rest
            </button>
          )}

          {phase === 'rest' && (
            <p className="text-[11px] text-[#6E645A] dark:text-[#B5AA9D]">
              Rest clock is {formatTimerClock(phaseSeconds)}. The dum flame stays off.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
