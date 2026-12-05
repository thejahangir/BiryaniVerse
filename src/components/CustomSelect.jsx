import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function CustomSelect({
  label,
  value,
  options,
  onChange,
  ariaLabel,
  openUp = false,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string'
      ? { value: opt, label: opt }
      : { value: opt.value ?? opt.id, label: opt.label }
  );

  const selectedOption =
    normalizedOptions.find((o) => o.value === value) || normalizedOptions[0];

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || label}
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-[#24211E] border transition-all cursor-pointer text-left ${
          open
            ? 'border-[#E58A22] ring-2 ring-[#E58A22]/30 text-[#24211E] dark:text-[#FFF8ED]'
            : 'border-[#EADFCF] dark:border-[#352F29] text-[#24211E] dark:text-[#FFF8ED] hover:border-[#E58A22]/70'
        }`}
      >
        <span className="truncate">{selectedOption?.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#E58A22] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel || label}
          className={`absolute left-0 right-0 z-50 max-h-60 overflow-y-auto rounded-2xl bg-white dark:bg-[#24211E] border border-[#EADFCF] dark:border-[#352F29] shadow-xl p-1.5 space-y-0.5 ${
            openUp ? 'bottom-full mb-1.5' : 'mt-1.5'
          }`}
        >
          {normalizedOptions.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#E58A22]/15 text-[#C97110] dark:text-[#E58A22] font-bold'
                      : 'text-[#24211E] dark:text-[#FFF8ED] hover:bg-[#FFF8ED] dark:hover:bg-[#181512]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#E58A22] shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
