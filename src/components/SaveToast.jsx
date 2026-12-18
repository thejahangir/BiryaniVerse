import { useEffect } from 'react';
import { Bookmark, X } from 'lucide-react';

const AUTO_HIDE_MS = 4000;

/**
 * Short confirmation after saving/removing a video, with Undo.
 * `toast` is { key, saved } or null; a new key restarts the timer.
 */
export default function SaveToast({ toast, onUndo, onDismiss, onOpenSaved }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onDismiss, AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <div
      aria-live="polite"
      className="fixed inset-x-0 bottom-20 md:bottom-6 z-50 flex justify-center px-4 pointer-events-none"
    >
      {toast && (
        <div
          key={toast.key}
          role="status"
          className="pointer-events-auto flex items-center gap-3 pl-4 pr-2 py-2 rounded-full bg-[#24211E] dark:bg-[#FFF8ED] text-[#FFF8ED] dark:text-[#24211E] shadow-xl text-sm"
        >
          <Bookmark
            className={`w-4 h-4 shrink-0 text-[#E58A22] ${toast.saved ? 'fill-[#E58A22]' : ''}`}
            aria-hidden="true"
          />
          <span className="font-medium">
            {toast.saved ? (
              <>
                Saved to{' '}
                <button
                  type="button"
                  onClick={onOpenSaved}
                  className="underline underline-offset-2 hover:text-[#E58A22] cursor-pointer"
                >
                  your list
                </button>
              </>
            ) : (
              'Removed from saved'
            )}
          </span>
          <button
            type="button"
            onClick={onUndo}
            className="px-3 h-9 rounded-full font-bold text-[#E58A22] hover:bg-white/10 dark:hover:bg-black/5 cursor-pointer"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-white/10 dark:hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
