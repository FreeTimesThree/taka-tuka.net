// Time and date, both can be overridden in the URL for testing.

// hour of the day as a decimal number; for testing: ?time=21:30
export function currentHour(search, now = new Date()) {
  const test = new URLSearchParams(search).get('time');
  if (test) {
    const [h, m = 0] = test.split(':').map(Number);
    return (h + m / 60) % 24;
  }
  return now.getHours() + now.getMinutes() / 60;
}

// for testing: ?date=2026-12-24 (keeps the current time of day)
export function currentDate(search, now = new Date()) {
  const test = new URLSearchParams(search).get('date');
  const date = new Date(now);
  if (test) {
    const [y, m, d] = test.split('-').map(Number);
    date.setFullYear(y, m - 1, d);
  }
  return date;
}
