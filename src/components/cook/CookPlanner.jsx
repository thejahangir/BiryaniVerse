import { useMemo, useState } from 'react';
import { AlarmClock, BellRing, CalendarPlus, Check, Clock } from 'lucide-react';
import { formatDuration, scheduleCookPlan } from '../../data/cookPlan';
import CustomSelect from '../CustomSelect';
import {
  activeTabReminders,
  cancelTabReminders,
  downloadCookCalendar,
  notificationsSupported,
  scheduleTabReminders,
} from '../../utils/cookReminders';

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short' });

function toInputTime(d) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function serveDate(dayOffset, hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}

/** Every quarter of an hour through the day. */
const TIME_OPTIONS = Array.from({ length: 96 }, (_, i) => {
  const d = new Date(2000, 0, 1, 0, i * 15);
  return { value: toInputTime(d), label: timeFmt.format(d) };
});

/** Lunch or dinner today if there is still time, otherwise dinner tomorrow. */
function defaultServing(totalMinutes) {
  const earliest = Date.now() + (totalMinutes + 10) * 60_000;
  for (const t of ['13:30', '20:00']) {
    if (serveDate(0, t).getTime() >= earliest) return { day: 0, time: t };
  }
  return serveDate(1, '20:00').getTime() >= earliest ? { day: 1, time: '20:00' } : { day: 2, time: '20:00' };
}

function sameDay(a, b) {
  return a.toDateString() === b.toDateString();
}

/** Pick when to eat; the plan works back to when each step should start. */
export default function CookPlanner({ plan }) {
  const initial = useMemo(() => defaultServing(plan.totalMinutes), [plan.totalMinutes]);
  const [day, setDay] = useState(initial.day);
  const [time, setTime] = useState(initial.time);
  const [reminderState, setReminderState] = useState(() =>
    activeTabReminders().recipeName === plan.recipeName ? 'on' : 'off'
  );

  const serveAt = useMemo(() => serveDate(day, time), [day, time]);
  const timed = useMemo(() => scheduleCookPlan(plan, serveAt), [plan, serveAt]);
  const startAt = timed[0]?.start;
  const tooLate = startAt && startAt.getTime() < Date.now();
  const earliestServe = new Date(Date.now() + plan.totalMinutes * 60_000);
  const now = new Date();

  const clock = (d) => `${sameDay(d, now) ? '' : `${dayFmt.format(d)} `}${timeFmt.format(d)}`;

  const handleTabReminders = async () => {
    if (reminderState === 'on') {
      cancelTabReminders();
      setReminderState('off');
      return;
    }
    const count = await scheduleTabReminders(plan.recipeName, timed);
    setReminderState(count > 0 ? 'on' : 'denied');
  };

  return (
    <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-charcoal dark:text-cream flex items-center gap-1.5">
            <AlarmClock className="w-4 h-4 text-saffron" aria-hidden="true" />
            When should I start?
          </h3>
          <p className="text-sm text-taupe-600 dark:text-taupe-300">
            Takes {formatDuration(plan.totalMinutes)} in total, from start to serving
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="flex rounded-xl border border-sand dark:border-umber overflow-hidden text-sm font-bold" role="group" aria-label="Serving day">
          {['Today', 'Tomorrow', dayFmt.format(serveDate(2, '12:00'))].map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={day === i}
              onClick={() => setDay(i)}
              className={`px-2.5 py-2 cursor-pointer ${
                day === i ? 'bg-saffron text-white' : 'bg-cream dark:bg-espresso text-charcoal dark:text-cream'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="w-36 text-sm font-bold uppercase tracking-wider text-taupe-600 dark:text-taupe-300">
          Food ready by
          <div className="mt-0.5 normal-case tracking-normal">
            <CustomSelect label="Food ready by" value={time} options={TIME_OPTIONS} onChange={setTime} />
          </div>
        </div>
      </div>

      {startAt && (
        <p
          className={`text-sm font-semibold rounded-xl px-3 py-2 ${
            tooLate
              ? 'bg-saffron/12 text-saffron-ink dark:text-saffron'
              : 'bg-leaf/12 text-leaf dark:text-leaf-light'
          }`}
          aria-live="polite"
        >
          {tooLate ? (
            <>
              Too late: you needed to start at {clock(startAt)}. The earliest it can be ready is{' '}
              <button type="button" className="underline font-bold cursor-pointer" onClick={() => {
                const d = new Date(earliestServe.getTime() + 15 * 60_000);
                const rounded = new Date(Math.ceil(d.getTime() / 900_000) * 900_000);
                const offset = Math.round((new Date(rounded.toDateString()) - new Date(now.toDateString())) / 86_400_000);
                setDay(Math.min(2, offset));
                setTime(toInputTime(rounded));
              }}>
                {clock(earliestServe)}
              </button>
              .
            </>
          ) : (
            <>Start cooking at {clock(startAt)}</>
          )}
        </p>
      )}

      <ol className="relative space-y-0.5 pl-4 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-sand dark:before:bg-umber">
        {timed.map((step) => (
          <li key={step.id} className="relative flex items-baseline gap-2 text-sm py-1">
            <span
              aria-hidden="true"
              className={`absolute -left-4 top-2 w-2.5 h-2.5 rounded-full border-2 ${
                step.passive ? 'bg-cream dark:bg-espresso border-leaf' : 'bg-saffron border-saffron'
              }`}
            />
            <span className="w-[4.5rem] shrink-0 font-bold tabular-nums text-saffron-ink dark:text-saffron">
              {clock(step.start)}
            </span>
            <span className="min-w-0 text-charcoal dark:text-cream">
              {step.title}
              <span className="text-taupe-500 dark:text-taupe-400">
                {' '}
                · {formatDuration(step.minutes)}
                {step.parallel ? ', at the same time' : step.passive ? ', just wait' : ''}
              </span>
            </span>
          </li>
        ))}
        <li className="relative flex items-baseline gap-2 text-sm py-1 font-bold">
          <span aria-hidden="true" className="absolute -left-4 top-2 w-2.5 h-2.5 rounded-full bg-leaf" />
          <span className="w-[4.5rem] shrink-0 tabular-nums text-leaf dark:text-leaf-light">{clock(serveAt)}</span>
          <span className="text-charcoal dark:text-cream">Serve</span>
        </li>
      </ol>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => downloadCookCalendar(plan.recipeName, timed)}
          disabled={tooLate}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-bold bg-saffron text-white hover:bg-saffron-hover disabled:opacity-50 cursor-pointer disabled:cursor-default"
        >
          <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
          Set phone reminders
        </button>
        {notificationsSupported() && (
          <button
            type="button"
            onClick={handleTabReminders}
            disabled={tooLate && reminderState !== 'on'}
            aria-pressed={reminderState === 'on'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-bold border cursor-pointer disabled:opacity-50 disabled:cursor-default ${
              reminderState === 'on'
                ? 'bg-leaf border-leaf text-white'
                : 'bg-cream dark:bg-espresso border-sand dark:border-umber text-charcoal dark:text-cream hover:border-leaf'
            }`}
          >
            {reminderState === 'on' ? <Check className="w-3.5 h-3.5" /> : <BellRing className="w-3.5 h-3.5" />}
            {reminderState === 'on' ? 'Reminders on' : 'Remind me on this page'}
          </button>
        )}
      </div>
      <p className="flex items-start gap-1 text-sm text-taupe-600 dark:text-taupe-300">
        <Clock className="w-3 h-3 mt-px shrink-0" aria-hidden="true" />
        {reminderState === 'denied'
          ? 'This site is not allowed to send alerts. Use "Set phone reminders" instead.'
          : '"Set phone reminders" adds each step to your phone calendar with an alarm. "Remind me on this page" works only while this page stays open.'}
      </p>
    </div>
  );
}
