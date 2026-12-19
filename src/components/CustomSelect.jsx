import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePresence } from '../hooks/usePresence';
import { Check, ChevronDown } from 'lucide-react';

const EDGE = 12; // space kept to the sides of the screen
const GAP = 6;
const MAX_HEIGHT = 320;

const FIELD =
  'w-full flex items-center justify-between gap-2 px-3.5 min-h-11 rounded-xl text-sm font-medium text-left bg-white dark:bg-charcoal border text-charcoal dark:text-cream transition-colors';

/**
 * The app's dropdown. Use it for every list of choices, never a native <select>.
 *
 * The list floats above everything (so drawers and cards cannot cut it off) and
 * opens upwards when there is more room there. Arrow keys, Home/End, typing a
 * letter, Enter and Escape all work.
 *
 * @param {Array<string|{value, label}>} props.options
 * @param {string}   props.label          read aloud; not shown
 * @param {string}   [props.className]    replaces the default field look of the button
 * @param {Function} [props.children]     draws the button: ({ label, open }) => node
 */
export default function CustomSelect({ label, value, options, onChange, className, children }) {
  const id = useId();
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const typedRef = useRef({ text: '', at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState(null);
  const motion = usePresence(open, 140);

  const items = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const selectedIndex = Math.max(0, items.findIndex((o) => o.value === value));

  const show = () => {
    setActive(selectedIndex);
    setPlace(null);
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);
  const pick = (index) => {
    if (items[index].value !== value) onChange(items[index].value);
    close();
  };

  // Put the list next to the button, on the side with room, inside the screen
  useLayoutEffect(() => {
    if (!open) return;
    const box = buttonRef.current.getBoundingClientRect();
    const width = Math.min(Math.max(box.width, 168), window.innerWidth - EDGE * 2);
    const below = window.innerHeight - box.bottom - GAP - EDGE;
    const above = box.top - GAP - EDGE;
    const wanted = Math.min(MAX_HEIGHT, listRef.current.scrollHeight + 2);
    const up = below < wanted && above > below;
    setPlace({
      left: Math.max(EDGE, Math.min(box.left, window.innerWidth - width - EDGE)),
      width,
      maxHeight: Math.min(MAX_HEIGHT, up ? above : below),
      ...(up ? { bottom: window.innerHeight - box.top + GAP } : { top: box.bottom + GAP }),
    });
  }, [open]);

  // Keep the highlighted choice in view (and the chosen one in the middle at first)
  const placed = Boolean(place);
  useLayoutEffect(() => {
    if (!placed) return;
    const list = listRef.current;
    const row = list.children[active];
    if (!row) return;
    if (row.offsetTop < list.scrollTop || row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
    }
  }, [placed, active]);

  useEffect(() => {
    if (!open) return undefined;
    const inside = (target) =>
      target instanceof Node && (listRef.current?.contains(target) || buttonRef.current?.contains(target));
    const onPointer = (e) => !inside(e.target) && close();
    // Close once the page has really moved away from the list, not on the last bit of a glide
    const startTop = buttonRef.current.getBoundingClientRect().top;
    const onScroll = () => {
      if (Math.abs(buttonRef.current.getBoundingClientRect().top - startTop) > 24) close();
    };
    // Caught first, so Escape closes the list and not the drawer behind it
    const onEscape = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close();
    };
    document.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('keydown', onEscape, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('keydown', onEscape, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', close);
    };
  }, [open, close]);

  const onKeyDown = (e) => {
    const last = items.length - 1;
    const move = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      Home: 0,
      End: last,
    }[e.key];
    if (move !== undefined) {
      e.preventDefault();
      if (open) setActive(move);
      else show();
    } else if (open && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      pick(active);
    } else if (open && e.key === 'Tab') {
      close();
    } else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      const text = (now - typedRef.current.at < 700 ? typedRef.current.text : '') + e.key.toLowerCase();
      typedRef.current = { text, at: now };
      const hit = items.findIndex((o) => o.label.toLowerCase().startsWith(text));
      if (hit >= 0) {
        if (!open) show();
        setActive(hit);
      }
    }
  };

  const current = items[selectedIndex]?.label;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-label={`${label}: ${current}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKeyDown}
        className={`cursor-pointer ${
          className ||
          `${FIELD} ${open ? 'border-saffron ring-2 ring-saffron/30' : 'border-sand dark:border-umber hover:border-saffron'}`
        }`}
      >
        {children ? children({ label: current, open }) : (
          <>
            <span className="truncate">{current}</span>
            <SelectArrow open={open} />
          </>
        )}
      </button>

      {motion !== 'closed' &&
        createPortal(
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            // Clicks must not reach the drawer or window this list belongs to
            onClick={(e) => e.stopPropagation()}
            data-motion={motion}
            style={place ? { ...place, transformOrigin: place.top === undefined ? 'bottom' : 'top' } : { visibility: 'hidden', top: 0, left: 0 }}
            className="anim-pop fixed z-[100] overflow-y-auto overscroll-contain p-1.5 rounded-2xl bg-white dark:bg-charcoal border border-saffron/40 shadow-xl shadow-espresso/15"
          >
            {items.map((o, i) => {
              const chosen = i === selectedIndex;
              return (
                <li
                  key={o.value}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={chosen}
                  onClick={() => pick(i)}
                  onPointerMove={() => i !== active && setActive(i)}
                  className={`flex items-center justify-between gap-3 min-h-11 px-3 rounded-xl text-sm cursor-pointer select-none ${
                    chosen
                      ? 'font-bold bg-saffron/15 text-saffron-ink dark:text-saffron'
                      : 'font-medium text-charcoal dark:text-cream'
                  } ${i === active ? (chosen ? 'bg-saffron/25' : 'bg-cream dark:bg-espresso') : ''}`}
                >
                  {o.label}
                  {chosen && <Check className="w-4 h-4 shrink-0 text-saffron" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </>
  );
}

/** The little arrow on a dropdown button; turns over while the list is open. */
export function SelectArrow({ open, className = 'w-4 h-4' }) {
  return (
    <ChevronDown
      aria-hidden="true"
      className={`shrink-0 text-saffron transition-transform duration-200 ${open ? 'rotate-180' : ''} ${className}`}
    />
  );
}
