import { useEffect, useState } from 'react';
import { BellRing, Loader2 } from 'lucide-react';
import { isStandaloneMode } from '../utils/install';
import { Reveal } from './Presence';

const ASKED_KEY = 'biryaniverse_push_asked_at';
const ASK_AGAIN_MS = 21 * 24 * 60 * 60 * 1000;
const WAIT_MS = 8000; // after the opening animation, once people have looked around

function askedLately() {
  try {
    return Date.now() - Number(localStorage.getItem(ASKED_KEY) || 0) < ASK_AGAIN_MS;
  } catch {
    return false;
  }
}

/**
 * In the installed app, offers phone notifications once. The phone's own
 * question only comes after "Yes": a "no" there can't be undone in the app.
 */
export default function PushInvite({ center }) {
  const { pushState, pushBusy, pushError, togglePush } = center;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pushState !== 'off' || !isStandaloneMode() || askedLately()) return undefined;
    const timer = setInterval(() => {
      // Never on top of an open video or window
      if (document.body.style.overflow === 'hidden') return;
      clearInterval(timer);
      setVisible(true);
    }, WAIT_MS);
    return () => clearInterval(timer);
  }, [pushState]);

  const answered = () => {
    setVisible(false);
    try {
      localStorage.setItem(ASKED_KEY, String(Date.now()));
    } catch {
      // Storage blocked
    }
  };

  return (
    <Reveal
      show={visible && pushState === 'off'}
      role="region"
      aria-label="Get notifications"
      className="anim-toast fixed bottom-18 md:bottom-5 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-sm z-40 rounded-2xl bg-white dark:bg-charcoal text-charcoal dark:text-cream border border-saffron/50 shadow-2xl p-4"
    >
      <div className="flex items-start gap-3">
        <span className="w-11 h-11 shrink-0 rounded-full bg-saffron/15 flex items-center justify-center">
          <BellRing className="w-5 h-5 text-saffron-ink dark:text-saffron" aria-hidden="true" />
        </span>
        <div className="text-sm">
          <h3 className="font-bold">Hear about new biryani videos?</h3>
          <p className="leading-snug">
            {pushError || 'Famous chefs and popular recipes, at most one message a day.'}
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2 text-sm font-bold">
        <button type="button" onClick={answered} className="flex-1 h-11 rounded-full border border-sand dark:border-umber cursor-pointer">
          Not now
        </button>
        <button
          type="button"
          disabled={pushBusy}
          onClick={async () => {
            if (await togglePush()) answered();
          }}
          className="flex-1 h-11 rounded-full bg-saffron hover:bg-saffron-hover text-white inline-flex items-center justify-center cursor-pointer"
        >
          {pushBusy ? <Loader2 className="w-5 h-5 animate-spin" aria-label="Switching on" /> : 'Yes, tell me'}
        </button>
      </div>
    </Reveal>
  );
}
