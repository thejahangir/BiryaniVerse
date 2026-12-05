import { useEffect, useState } from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import bvIco from '../assets/img/bv-ico.png';

const DISMISS_STORAGE_KEY = 'biryaniverse_pwa_dismissed_at';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isMobileViewportOrUa() {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 768 ||
    /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent)
  );
}

export default function InstallPwaBanner({
  deferredPrompt,
  onPromptConsumed,
  isInstalled,
}) {
  const [visible, setVisible] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  const isIos = isIosDevice();

  useEffect(() => {
    if (isInstalled || isStandaloneMode()) {
      setVisible(false);
      return;
    }

    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_STORAGE_KEY) || 0);
      if (dismissedAt && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS) {
        return;
      }
    } catch {
      // Ignore storage errors
    }

    // Show immediately when native install prompt arrives, or after 2s on mobile browsers
    if (deferredPrompt) {
      setVisible(true);
      return;
    }

    if (isMobileViewportOrUa()) {
      const timer = setTimeout(() => setVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [deferredPrompt, isInstalled]);

  if (!visible || isInstalled || isStandaloneMode()) return null;

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore
    }
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setVisible(false);
        }
        onPromptConsumed?.();
      } catch {
        setShowInstructions(true);
      }
      return;
    }

    setShowInstructions((v) => !v);
  };

  return (
    <div
      role="region"
      aria-label="Add BiryaniVerse to Home Screen"
      className="fixed bottom-16 md:bottom-5 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-sm z-40 rounded-2xl bg-white dark:bg-[#24211E] border border-[#E58A22]/50 shadow-2xl p-4 space-y-3"
    >
      <div className="flex items-start gap-3">
        <img
          src={bvIco}
          alt="BiryaniVerse App Icon"
          className="w-11 h-11 rounded-xl shrink-0 border border-[#EADFCF] dark:border-[#352F29]"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-[#24211E] dark:text-[#FFF8ED] leading-tight">
              Add BiryaniVerse to Home Screen
            </h3>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install prompt"
              className="p-1 -mt-1 -mr-1 rounded-full text-[#85796D] hover:text-[#24211E] dark:hover:text-[#FFF8ED] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#6E645A] dark:text-[#B5AA9D] mt-0.5 leading-snug">
            Launch instantly like an app with saved recipes &amp; offline kitchen access.
          </p>
        </div>
      </div>

      {showInstructions && (
        <div className="p-3 rounded-xl bg-[#FFF8ED] dark:bg-[#181512] border border-[#EADFCF] dark:border-[#352F29] text-xs text-[#24211E] dark:text-[#FFF8ED] space-y-1.5">
          {isIos ? (
            <>
              <p className="flex items-center gap-1.5">
                <Share className="w-3.5 h-3.5 text-[#E58A22] shrink-0" />
                <span>
                  1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <PlusSquare className="w-3.5 h-3.5 text-[#477447] shrink-0" />
                <span>
                  2. Select <strong>Add to Home Screen</strong>.
                </span>
              </p>
            </>
          ) : (
            <p>
              Open your browser menu (<strong>⋮</strong>) and tap{' '}
              <strong>Add to Home screen</strong> or <strong>Install app</strong>.
            </p>
          )}
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleDismiss}
          className="px-3 py-1.5 rounded-full text-xs font-semibold text-[#6E645A] dark:text-[#B5AA9D] hover:text-[#24211E] dark:hover:text-[#FFF8ED] cursor-pointer"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#E58A22] hover:bg-[#CF7816] text-white shadow-xs transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          {showInstructions ? 'Got it' : 'Add to Home Screen'}
        </button>
      </div>
    </div>
  );
}
