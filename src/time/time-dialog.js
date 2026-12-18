// The dialog for date and time, an easter egg: a click on the sun or the moon opens it.
// Date and time are written into the URL fragment (#date=...&time=...), which main.js already follows.
import { currentDate, currentHour } from '../sky/clock.js';
import { formatDate, fragment, hourOf, minuteOf, stepDay, stepHour, stepMinute } from './time.js';

const pad = (n) => String(n).padStart(2, '0');

export function setupTimeDialog(doc, sound) {
  const dialog = doc.getElementById('time-dialog');
  const get = (id) => doc.getElementById(id);

  const now = () => ({ date: currentDate(location.hash), minutes: Math.round(currentHour(location.hash) * 60) % 1440 });
  const fixed = () => /(^|[#&])(date|time)=/.test(location.hash);

  function refresh() {
    const { date, minutes } = now();
    get('date-value').textContent = formatDate(date);
    get('hour-value').textContent = pad(hourOf(minutes));
    get('minute-value').textContent = pad(minuteOf(minutes));
    get('setting-now').hidden = !fixed();
  }

  // every step fixes date and time in the URL, main.js moves the sky there
  const go = (date, minutes) => { location.hash = fragment(date, minutes); refresh(); };
  const step = (id, change) => get(id).addEventListener('click', () => {
    sound.click();
    const { date, minutes } = now();
    change(date, minutes);
  });
  step('date-prev', (date, minutes) => go(stepDay(date, -1), minutes));
  step('date-next', (date, minutes) => go(stepDay(date, 1), minutes));
  step('hour-prev', (date, minutes) => go(date, stepHour(minutes, -1)));
  step('hour-next', (date, minutes) => go(date, stepHour(minutes, 1)));
  step('minute-prev', (date, minutes) => go(date, stepMinute(minutes, -1)));
  step('minute-next', (date, minutes) => go(date, stepMinute(minutes, 1)));

  get('setting-now').addEventListener('click', () => {
    history.replaceState(null, '', location.pathname + location.search);
    dispatchEvent(new HashChangeEvent('hashchange'));
    refresh();
  });
  addEventListener('hashchange', refresh);
  // not modal, so Escape does not close it by itself
  dialog.addEventListener('keydown', (e) => { if (e.key === 'Escape') { dialog.close(); } });

  return {
    // the sun and the moon open the panel and close it again
    toggle() {
      if (dialog.open) { return dialog.close(); }
      refresh();
      dialog.show();
    },
    close: () => dialog.close(),
  };
}
