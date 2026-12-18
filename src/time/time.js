// Stepping through date and time for the settings dialog.

const DAY = 24 * 60;
const STEP = 15; // minutes

const pad = (n) => String(n).padStart(2, '0');

// local date as YYYY-MM-DD
export const formatDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// the date one day before or after (-1 / 1)
export function stepDay(date, direction) {
  const next = new Date(date);
  next.setDate(next.getDate() + direction);
  return next;
}

const wrap = (minutes) => ((minutes % DAY) + DAY) % DAY;

// one hour on, keeps the minutes; wraps around midnight without changing the day
export const stepHour = (minutes, direction) => wrap(minutes + direction * 60);

// to the next or previous quarter of an hour (:00, :15, :30, :45), moves on into the next hour
export const stepMinute = (minutes, direction) =>
  wrap((direction > 0 ? Math.floor(minutes / STEP) + 1 : Math.ceil(minutes / STEP) - 1) * STEP);

export const hourOf = (minutes) => Math.floor(minutes / 60);
export const minuteOf = (minutes) => minutes % 60;
export const formatTime = (minutes) => `${pad(hourOf(minutes))}:${pad(minuteOf(minutes))}`;

// URL fragment that fixes date and time, as read by sky/clock.js
export const fragment = (date, minutes) => `#date=${formatDate(date)}&time=${formatTime(minutes)}`;
