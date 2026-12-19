// Reminders for a scheduled cook. Two routes:
// - a calendar file (.ics) with an alarm on each step, which the phone's own
//   calendar delivers even when the site is closed
// - notifications from this tab while it stays open
// The tab timers live at module level so they survive closing the player.

let pending = [];
let pendingLabel = '';

const pad = (n) => String(n).padStart(2, '0');
function icsDate(d) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
    d.getUTCHours()
  )}${pad(d.getUTCMinutes())}00Z`;
}
const icsText = (s) => String(s).replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');

export function buildCookCalendar(recipeName, timedSteps) {
  const stamp = icsDate(new Date());
  const events = timedSteps.map((step, i) =>
    [
      'BEGIN:VEVENT',
      `UID:${stamp}-${i}-${step.id}@biryaniverse.shop`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(step.start)}`,
      `DTEND:${icsDate(step.end)}`,
      `SUMMARY:${icsText(`${step.title} (${recipeName})`)}`,
      `DESCRIPTION:${icsText(step.detail)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsText(step.title)}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n')
  );
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BiryaniVerse//Cook Planner//EN',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadCookCalendar(recipeName, timedSteps) {
  const blob = new Blob([buildCookCalendar(recipeName, timedSteps)], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${recipeName.replace(/[^\w]+/g, '-').toLowerCase()}-cook-plan.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function notify(title, body) {
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.();
    if (reg?.showNotification) {
      await reg.showNotification(title, { body, icon: '/icons/icon-192.png', badge: '/icons/badge-96.png', tag: 'bv-cook' });
      return;
    }
  } catch {
    // Fall through to a page notification
  }
  try {
    new Notification(title, { body });
  } catch {
    // Notifications unavailable
  }
}

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function cancelTabReminders() {
  pending.forEach(clearTimeout);
  pending = [];
  pendingLabel = '';
}

/** Returns the number of reminders scheduled, or 0 if permission was refused. */
export async function scheduleTabReminders(recipeName, timedSteps) {
  if (!notificationsSupported()) return 0;
  const permission =
    Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  if (permission !== 'granted') return 0;

  cancelTabReminders();
  const now = Date.now();
  timedSteps.forEach((step) => {
    const delay = step.start.getTime() - now;
    if (delay < 0 || delay > 2 ** 31 - 1) return;
    pending.push(setTimeout(() => notify(`Time to: ${step.title}`, `${recipeName}. ${step.detail}`), delay));
  });
  pendingLabel = recipeName;
  return pending.length;
}

export function activeTabReminders() {
  return { count: pending.length, recipeName: pendingLabel };
}
