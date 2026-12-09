// The sky moves from the shown moment to a new one, the shorter way round.

const DURATION = 3000; // ms for the longest way (half a day or half a moon cycle)
const MINIMUM = 500; // ms

const ease = (t) => t * t * (3 - 2 * t);

const mod = (x, period) => ((x % period) + period) % period;

// signed distance from `from` to `to` the shorter way round a cycle of `period`
const shortest = (from, to, period) => mod(to - from + period / 2, period) - period / 2;

const along = (from, to, period, t) => mod(from + shortest(from, to, period) * t, period);

// how long the way takes: 1 for the longest, 0 for none
const length = (from, to) =>
  Math.max(Math.abs(shortest(from.hour, to.hour, 24)) / 12, Math.abs(shortest(from.phase, to.phase, 1)) / 0.5);

// state at progress t (0..1) between two { hour, phase } states
export function between(from, to, t) {
  if (t >= 1) { return to; }
  return {
    hour: along(from.hour, to.hour, 24, ease(t)),
    phase: along(from.phase, to.phase, 1, ease(t)),
  };
}

// returns a function that stops the movement
export function playTransition(from, to, render, reducedMotion) {
  if (reducedMotion.matches || (from.hour === to.hour && from.phase === to.phase)) {
    render(to);
    return () => {};
  }
  render(from);
  const duration = Math.max(MINIMUM, DURATION * length(from, to));
  let start, frame;
  const step = (now) => {
    start ??= now;
    const t = Math.min(1, (now - start) / duration);
    render(between(from, to, t));
    if (t < 1) { frame = requestAnimationFrame(step); }
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
