import SteadyClock from '../SteadyClock';
import { useCallback, useEffect, useRef, useState } from 'react';
import { rememberOpener } from '../../hooks/useDialog';
import { useMotionState } from '../Presence';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatDuration } from '../../data/cookPlan';
import { playTimerChime } from '../../utils/chime';
import DonenessGuide from './DonenessGuide';
import LayeringDiagram from './LayeringDiagram';

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getRecognitionClass() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function clock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Map a spoken phrase to a command. Accepts a few Hindi/Urdu words too. */
export function parseVoiceCommand(phrase) {
  const p = phrase.toLowerCase();
  if (/\b(close|exit|stop cooking|band karo)\b/.test(p)) return 'close';
  if (/\bnext layer\b/.test(p)) return 'layer';
  if (/\b(start|resume) (the )?timer\b|\btimer (start|on)\b|^timer$/.test(p)) return 'start';
  if (/\b(pause|stop)( the)? timer\b|\b(pause|ruko)\b/.test(p)) return 'pause';
  if (/\b(reset)( the)? timer\b/.test(p)) return 'reset';
  if (/\b(next|forward|done|aage|agla)\b/.test(p)) return 'next';
  if (/\b(back|previous|go back|pichla|peeche)\b/.test(p)) return 'back';
  if (/\b(repeat|again|say that again|phir se|dobara)\b/.test(p)) return 'repeat';
  return null;
}

/**
 * Full-screen, large-type step view for cooking with messy hands.
 * Arrow keys or voice move between steps; steps can be read aloud.
 */
export default function HandsFreeCookMode({ open, onClose, plan }) {
  const steps = plan.steps;
  const [idx, setIdx] = useState(0);
  const [remaining, setRemaining] = useState(null);
  const [running, setRunning] = useState(false);
  const [layersFilled, setLayersFilled] = useState(0);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const Recognition = getRecognitionClass();
  const [readAloud, setReadAloud] = useState(canSpeak);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [voiceError, setVoiceError] = useState('');

  const motion = useMotionState();
  const containerRef = useRef(null);
  const recognitionRef = useRef(null);
  const listeningRef = useRef(false);
  const commandRef = useRef(() => {});
  const step = steps[idx];

  const speak = useCallback(
    (text) => {
      if (!canSpeak) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-IN';
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    },
    [canSpeak]
  );

  const speakStep = useCallback(
    (i) => {
      const s = steps[i];
      if (!s) return;
      speak(`Step ${i + 1}. ${s.title}. ${s.detail}`);
    },
    [speak, steps]
  );

  // Reset per step: timer, layers
  useEffect(() => {
    if (!open) return;
    setRunning(false);
    setRemaining(step?.timerSeconds ?? null);
    setLayersFilled(0);
    if (readAloud) speakStep(idx);
  }, [open, idx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Start at step 1 each time it opens
  useEffect(() => {
    if (open) setIdx(0);
  }, [open]);

  // Countdown
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          playTimerChime();
          speak(`${steps[idx]?.title}: timer done.`);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, idx, speak, steps]);

  const go = useCallback(
    (delta) => setIdx((i) => Math.max(0, Math.min(steps.length - 1, i + delta))),
    [steps.length]
  );

  const stopListening = useCallback(() => {
    listeningRef.current = false;
    setListening(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      // already stopped
    }
  }, []);

  const handleClose = useCallback(() => {
    stopListening();
    if (canSpeak) window.speechSynthesis.cancel();
    onClose();
  }, [canSpeak, onClose, stopListening]);

  // Latest command handler, read by the long-lived recognition callback
  commandRef.current = (cmd) => {
    if (cmd === 'next') go(1);
    else if (cmd === 'back') go(-1);
    else if (cmd === 'repeat') speakStep(idx);
    else if (cmd === 'start' && remaining > 0) setRunning(true);
    else if (cmd === 'pause') setRunning(false);
    else if (cmd === 'reset' && step?.timerSeconds) {
      setRunning(false);
      setRemaining(step.timerSeconds);
    } else if (cmd === 'layer' && step?.layering) setLayersFilled((n) => Math.min(plan.layers.length, n + 1));
    else if (cmd === 'close') handleClose();
  };

  const startListening = () => {
    if (!Recognition) return;
    setVoiceError('');
    const rec = new Recognition();
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const result = e.results[e.results.length - 1];
      const phrase = result[0].transcript.trim();
      setHeard(phrase);
      const cmd = parseVoiceCommand(phrase);
      if (cmd) commandRef.current(cmd);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setVoiceError('Microphone access is blocked. Allow it in the browser to use voice.');
        stopListening();
      }
    };
    rec.onend = () => {
      // Browsers stop after a pause; keep listening until turned off.
      if (listeningRef.current) {
        try {
          rec.start();
        } catch {
          stopListening();
        }
      }
    };
    recognitionRef.current = rec;
    listeningRef.current = true;
    setListening(true);
    try {
      rec.start();
    } catch {
      stopListening();
    }
  };

  // Stop voice and speech when closed or unmounted
  useEffect(() => {
    if (!open) stopListening();
    return () => {
      listeningRef.current = false;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      if (canSpeak) window.speechSynthesis.cancel();
    };
  }, [open, canSpeak, stopListening]);

  // Keep the screen on while cooking
  useEffect(() => {
    if (!open || !('wakeLock' in navigator)) return undefined;
    let lock = null;
    let cancelled = false;
    const acquire = () =>
      navigator.wakeLock
        .request('screen')
        .then((l) => {
          if (cancelled) l.release();
          else lock = l;
        })
        .catch(() => {});
    acquire();
    const onVisible = () => document.visibilityState === 'visible' && acquire();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release().catch(() => {});
    };
  }, [open]);

  // Keys, in the capture phase so the player behind does not react too.
  useEffect(() => {
    if (!open) return undefined;
    const returnFocus = rememberOpener(containerRef.current);
    const focusTimer = setTimeout(() => containerRef.current?.querySelector('[data-autofocus]')?.focus(), 30);
    const onKey = (e) => {
      const container = containerRef.current;
      if (!container) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        handleClose();
        return;
      }
      if (e.key === 'Tab') {
        e.stopPropagation();
        const items = [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (!container.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (e.target.closest?.('input, textarea')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        e.stopPropagation();
        commandRef.current('next');
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        e.stopPropagation();
        commandRef.current('back');
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey, true);
      returnFocus();
    };
  }, [open, handleClose]);

  if (!open || !step || typeof document === 'undefined') return null;

  const progress = ((idx + 1) / steps.length) * 100;
  const isLast = idx === steps.length - 1;

  return createPortal(
    <div
      ref={containerRef}
      data-motion={motion}
      role="dialog"
      aria-modal="true"
      aria-label={`Cook step by step: ${plan.recipeName}`}
      className="anim-sheet fixed inset-0 z-[80] flex flex-col bg-espresso text-cream"
    >
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 sm:px-8 pt-4 pb-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold uppercase tracking-widest text-saffron">
            Step {idx + 1} of {steps.length}
          </p>
          <p className="text-sm text-taupe-300 truncate">{plan.recipeName}</p>
        </div>
        {canSpeak && (
          <button
            type="button"
            onClick={() => {
              const next = !readAloud;
              setReadAloud(next);
              if (!next) window.speechSynthesis.cancel();
            }}
            aria-pressed={readAloud}
            aria-label={readAloud ? 'Stop reading steps out loud' : 'Read steps out loud'}
            className={`p-3 rounded-full border cursor-pointer ${readAloud ? 'bg-saffron border-saffron text-white' : 'border-umber-light text-cream'}`}
          >
            {readAloud ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        )}
        {Recognition && (
          <button
            type="button"
            onClick={() => (listening ? stopListening() : startListening())}
            aria-pressed={listening}
            aria-label={listening ? 'Stop voice control' : 'Control with your voice'}
            className={`p-3 rounded-full border cursor-pointer ${listening ? 'bg-leaf border-leaf text-white' : 'border-umber-light text-cream'}`}
          >
            {listening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>
        )}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="p-3 rounded-full bg-umber hover:bg-saffron text-cream cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="h-1.5 bg-umber mx-4 sm:mx-8 rounded-full overflow-hidden" aria-hidden="true">
        <div className="h-full bg-saffron transition-[width] duration-300" style={{ width: `${progress}%` }} />
      </div>

      {/* Step */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-10">
        <div className="max-w-3xl mx-auto space-y-6" aria-live="polite">
          <div>
            <p className="text-sm font-semibold text-taupe-300">
              {formatDuration(step.minutes)}
              {step.parallel ? ' · do this at the same time' : step.passive ? ' · just wait' : ''}
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold leading-tight mt-1">{step.title}</h2>
            <p className="text-lg sm:text-2xl leading-relaxed text-taupe-200 mt-3">{step.detail}</p>
          </div>

          {remaining !== null && step.timerSeconds && (
            <div className={`flex flex-wrap items-center gap-4 p-4 sm:p-5 rounded-2xl border ${remaining === 0 ? 'border-leaf bg-leaf/20' : running ? 'border-saffron bg-saffron/10' : 'border-umber bg-charcoal'}`}>
              <span className="font-bold tabular-nums text-5xl sm:text-7xl" role="timer">
                <SteadyClock time={clock(remaining)} />
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  disabled={remaining === 0}
                  aria-label={running ? 'Pause timer' : 'Start timer'}
                  className="p-4 rounded-2xl bg-saffron text-white disabled:opacity-40 cursor-pointer"
                >
                  {running ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 fill-white" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setRemaining(step.timerSeconds);
                  }}
                  aria-label="Reset timer"
                  className="p-4 rounded-2xl border border-umber-light text-cream cursor-pointer"
                >
                  <RotateCcw className="w-7 h-7" />
                </button>
              </div>
              {remaining === 0 && <span className="text-lg font-bold text-leaf-light">Done</span>}
            </div>
          )}

          {step.doneness && (
            <div className="text-charcoal dark:text-cream bg-cream dark:bg-charcoal rounded-2xl">
              <DonenessGuide spec={step.doneness} large />
            </div>
          )}

          {step.layering && (
            <div className="p-4 rounded-2xl bg-cream dark:bg-charcoal text-charcoal dark:text-cream">
              <LayeringDiagram
                layers={plan.layers}
                filled={layersFilled}
                onFilledChange={setLayersFilled}
                title='Say "next layer" after adding each layer'
              />
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="px-4 sm:px-8 pb-5 pt-3 border-t border-umber space-y-2">
        {(listening || voiceError) && (
          <p className="text-center text-sm text-taupe-300" aria-live="polite">
            {voiceError ||
              (heard
                ? `Heard: “${heard}”`
                : 'Listening. Say “next”, “back”, “repeat”, “start timer” or “pause”. You can also say “agla” or “phir se”.')}
          </p>
        )}
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={idx === 0}
            className="inline-flex items-center justify-center gap-2 py-4 rounded-2xl border border-umber-light text-lg font-bold disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
            Back
          </button>
          <button
            type="button"
            onClick={() => speakStep(idx)}
            disabled={!canSpeak}
            className="inline-flex items-center justify-center gap-2 py-4 rounded-2xl bg-umber text-lg font-bold disabled:opacity-35 cursor-pointer"
          >
            <Volume2 className="w-6 h-6" />
            Repeat
          </button>
          <button
            type="button"
            data-autofocus
            onClick={() => (isLast ? handleClose() : go(1))}
            className="inline-flex items-center justify-center gap-2 py-4 rounded-2xl bg-saffron hover:bg-saffron-hover text-white text-lg font-bold cursor-pointer"
          >
            {isLast ? 'Done' : 'Next'}
            {!isLast && <ChevronRight className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
