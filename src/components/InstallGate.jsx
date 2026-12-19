import { useEffect, useState } from 'react';
import {
  Feather,
  Bookmark,
  CheckCircle2,
  Copy,
  Download,
  Ellipsis,
  EllipsisVertical,
  ExternalLink,
  Loader2,
  PlusSquare,
  Share,
  Smartphone,
  Zap,
} from 'lucide-react';
import bvIco from '../assets/img/bv-ico.png';
import { chromeLink, dismissInstallBanner, isInAppBrowser, isIos, isIosChrome, mustInstall } from '../utils/install';

const INSTALLED_KEY = 'biryaniverse_app_installed';
const SKIPPED_KEY = 'biryaniverse_install_skipped'; // until the tab is closed
const WAIT_FOR_PROMPT_MS = 4000;

const BENEFITS = [
  { icon: Zap, text: 'Opens in one tap, full screen' },
  { icon: Bookmark, text: 'Saved videos always at hand' },
  { icon: Feather, text: 'Free and takes almost no space' },
];

const IPHONE_STEPS = [
  {
    icon: Share,
    text: isIosChrome ? (
      <>Tap <strong>Share</strong> at the top, next to the address</>
    ) : (
      <>Tap <strong>Share</strong> at the bottom of the screen. Not there? Tap <strong>•••</strong> first</>
    ),
  },
  { icon: PlusSquare, text: <>Scroll down and tap <strong>Add to Home Screen</strong></> },
  { icon: Smartphone, text: <>Tap <strong>Add</strong>, then open BiryaniVerse from your home screen</> },
];

const ANDROID_STEPS = [
  { icon: EllipsisVertical, text: <>Tap the browser menu <strong>⋮</strong></> },
  { icon: PlusSquare, text: <>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong></> },
  { icon: Smartphone, text: <>Open BiryaniVerse from your home screen</> },
];

const IN_APP_IPHONE_STEPS = [
  { icon: Ellipsis, text: <>Tap the <strong>•••</strong> or share button on this screen</> },
  { icon: ExternalLink, text: <>Tap <strong>Open in Safari</strong> or <strong>Open in browser</strong></> },
];

const BUTTON =
  'w-full h-12 inline-flex items-center justify-center gap-2 rounded-full text-base font-bold cursor-pointer transition-colors';
const PRIMARY = `${BUTTON} bg-saffron hover:bg-saffron-hover text-white shadow-lg shadow-saffron/30`;

function readInstalled() {
  try {
    return localStorage.getItem(INSTALLED_KEY) === '1';
  } catch {
    return false;
  }
}

function saveInstalled(yes) {
  try {
    if (yes) localStorage.setItem(INSTALLED_KEY, '1');
    else localStorage.removeItem(INSTALLED_KEY);
  } catch {
    // Storage blocked
  }
}

function Steps({ items }) {
  return (
    <ol className="space-y-2">
      {items.map(({ icon: Icon, text }, i) => (
        <li
          key={i}
          className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber text-sm"
        >
          <span className="w-7 h-7 shrink-0 rounded-full bg-saffron text-white font-bold flex items-center justify-center">
            {i + 1}
          </span>
          <span className="flex-1 leading-snug">{text}</span>
          <Icon className="w-5 h-5 shrink-0 text-saffron-ink dark:text-saffron" aria-hidden="true" />
        </li>
      ))}
    </ol>
  );
}

function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
        } catch {
          // Clipboard blocked
        }
      }}
      className={PRIMARY}
    >
      {copied ? <CheckCircle2 className="w-5 h-5" aria-hidden="true" /> : <Copy className="w-5 h-5" aria-hidden="true" />}
      {copied ? 'Copied. Paste it in Safari' : 'Copy the link'}
    </button>
  );
}

/** The full-screen "install the app" page phones see instead of the website. */
function InstallScreen({ onSkip }) {
  const [prompt, setPrompt] = useState(null);
  const [waiting, setWaiting] = useState(!isIos && !isInAppBrowser);
  const [installing, setInstalling] = useState(false);
  const [installed, setInstalled] = useState(readInstalled);

  useEffect(() => {
    // The browser only offers this when the app is not on the phone (any more)
    const onPrompt = (e) => {
      e.preventDefault();
      setPrompt(e);
      setWaiting(false);
      setInstalled(false);
      saveInstalled(false);
    };
    const onInstalled = () => {
      setPrompt(null);
      setInstalling(false);
      setInstalled(true);
      saveInstalled(true);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    const timer = setTimeout(() => setWaiting(false), WAIT_FOR_PROMPT_MS);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
      clearTimeout(timer);
    };
  }, []);

  const install = async () => {
    setInstalling(true);
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome !== 'accepted') setInstalling(false);
    } catch {
      setInstalling(false);
    }
    // A prompt works once. The browser sends a new one if the visitor said no.
    setPrompt(null);
  };

  let action;
  if (installed) {
    action = (
      <>
        <p role="status" className="flex items-center gap-3 p-4 rounded-2xl bg-leaf/12 text-sm font-semibold">
          <CheckCircle2 className="w-6 h-6 shrink-0 text-leaf dark:text-leaf-light" aria-hidden="true" />
          The app is on your phone. Go to your home screen and tap the BiryaniVerse icon.
        </p>
        <button
          type="button"
          onClick={() => {
            setInstalled(false);
            saveInstalled(false);
          }}
          className="w-full min-h-11 text-sm font-semibold underline underline-offset-4 cursor-pointer"
        >
          I can&apos;t find it
        </button>
      </>
    );
  } else if (isInAppBrowser) {
    action = isIos ? (
      <>
        <p className="text-sm font-semibold">First open this page in Safari:</p>
        <Steps items={IN_APP_IPHONE_STEPS} />
        <CopyLinkButton />
      </>
    ) : (
      <>
        <p className="text-sm font-semibold">The app can only be installed from your browser.</p>
        <a href={chromeLink()} className={PRIMARY}>
          <ExternalLink className="w-5 h-5" aria-hidden="true" />
          Open in Chrome
        </a>
      </>
    );
  } else if (isIos) {
    // Apple gives websites no way to offer an install button
    action = (
      <>
        <p className="text-sm font-semibold">On iPhone, you install it yourself in 3 quick steps:</p>
        <Steps items={IPHONE_STEPS} />
      </>
    );
  } else if (installing || (waiting && !prompt)) {
    action = (
      <button type="button" disabled className={`${PRIMARY} opacity-80`}>
        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
        {installing ? 'Installing…' : 'Getting ready…'}
      </button>
    );
  } else if (prompt) {
    action = (
      <button type="button" onClick={install} className={PRIMARY}>
        <Download className="w-5 h-5" aria-hidden="true" />
        Install the app
      </button>
    );
  } else {
    action = (
      <>
        <Steps items={ANDROID_STEPS} />
        <p className="text-sm">Already installed? Open it from your home screen.</p>
      </>
    );
  }

  return (
    <main className="relative min-h-dvh flex flex-col bg-cream dark:bg-espresso text-charcoal dark:text-cream px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      {/* Small on purpose, but the area to tap is finger-sized */}
      <button
        type="button"
        onClick={() => onSkip(prompt)}
        className="absolute right-1 top-[env(safe-area-inset-top)] min-w-11 min-h-11 px-3 text-xs cursor-pointer"
      >
        Skip
      </button>

      <div className="w-full max-w-sm mx-auto flex-1 flex flex-col justify-center gap-5">
        <div className="text-center">
          <img
            src={bvIco}
            alt=""
            className="w-20 h-20 mx-auto rounded-3xl border border-sand dark:border-umber shadow-lg"
          />
          <h1 className="mt-4 text-2xl font-bold">
            Biryani<span className="text-saffron">Verse</span> is an app
          </h1>
          <p className="mt-1 text-sm">Install it on your phone to start watching and cooking.</p>
        </div>

        <ul className="space-y-2.5 text-sm">
          {BENEFITS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              <span className="w-9 h-9 shrink-0 rounded-full bg-saffron/15 flex items-center justify-center">
                <Icon className="w-4 h-4 text-saffron-ink dark:text-saffron" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>

        <div className="space-y-3">{action}</div>
      </div>
    </main>
  );
}

function wasSkipped() {
  try {
    return sessionStorage.getItem(SKIPPED_KEY) === '1';
  } catch {
    return false;
  }
}

/** Shows the website, or the install page on a phone browser until it is skipped. */
export default function InstallGate({ children }) {
  const [blocked, setBlocked] = useState(() => mustInstall() && !wasSkipped());
  const [unusedPrompt, setUnusedPrompt] = useState(null);

  // Hand the browser's install offer to the site, for "Install" in the profile
  useEffect(() => {
    if (!blocked && unusedPrompt) window.dispatchEvent(unusedPrompt);
  }, [blocked, unusedPrompt]);

  if (!blocked) return children;

  const skip = (prompt) => {
    try {
      sessionStorage.setItem(SKIPPED_KEY, '1');
    } catch {
      // Storage blocked: the page shows again after a reload
    }
    dismissInstallBanner(); // they have just said no
    setUnusedPrompt(prompt);
    setBlocked(false);
  };
  return <InstallScreen onSkip={skip} />;
}
