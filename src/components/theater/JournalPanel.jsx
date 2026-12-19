import { Award, Flame } from 'lucide-react';

/** Spice rating and notes for this video, kept for the Passport. */
export default function JournalPanel({
  rating,
  onRatingChange,
  note,
  onNoteChange,
  saved,
  onSave,
  isCooked,
  onToggleCooked,
}) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-taupe-600 dark:text-taupe-300">
        Write down what you changed and how spicy it was, so you remember next time. Your notes are saved in My cooking.
      </p>

      <div>
        <span className="block text-[11px] font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 mb-1.5">
          How spicy was it?
        </span>
        <div className="flex items-center gap-1.5" role="group" aria-label="Spice rating">
          {[1, 2, 3, 4, 5].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onRatingChange(lvl)}
              aria-label={`Rate ${lvl} out of 5`}
              aria-pressed={lvl === rating}
              className="w-10 h-10 rounded-xl bg-white dark:bg-charcoal border border-sand dark:border-umber flex items-center justify-center cursor-pointer hover:border-saffron"
            >
              <Flame className={`w-5 h-5 ${lvl <= rating ? 'text-saffron fill-saffron' : 'text-taupe-200 dark:text-umber-light'}`} />
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300 mb-1.5">
          Kitchen notes
        </span>
        <textarea
          rows={5}
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="e.g. Used less chilli, cooked 30 min on low flame, family loved it…"
          className="w-full p-3 rounded-xl text-sm bg-white dark:bg-charcoal border border-sand dark:border-umber text-charcoal dark:text-cream placeholder:text-taupe-450 dark:placeholder:text-taupe-400 focus:outline-none focus:ring-2 focus:ring-saffron/40"
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleCooked}
          aria-pressed={isCooked}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer ${
            isCooked ? 'bg-leaf text-white border-leaf' : 'border-sand dark:border-umber text-charcoal dark:text-cream hover:border-leaf'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          {isCooked ? 'Marked as cooked' : 'I cooked this'}
        </button>
        <button
          type="button"
          onClick={onSave}
          className="px-5 py-2 rounded-full text-xs font-bold bg-saffron hover:bg-saffron-hover text-white cursor-pointer"
        >
          {saved ? 'Saved' : 'Save notes'}
        </button>
      </div>
    </div>
  );
}
