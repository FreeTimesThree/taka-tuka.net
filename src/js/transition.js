// The sky moves from the shown moment to the one requested with #time= or #date=.

const DURATION = 3000; // ms

const ease = (t) => t * t * (3 - 2 * t);

// moves forward only, wrapping around after `period`
const forward = (from, to, period, t) => (from + ((to - from + period) % period) * t) % period;

// state at progress t (0..1) between two { hour, phase } states
export function between(from, to, t) {
  if (t >= 1) return to;
  return {
    hour: forward(from.hour, to.hour, 24, ease(t)),
    phase: forward(from.phase, to.phase, 1, ease(t)),
  };
}

// returns a function that stops the movement
export function playTransition(from, to, render, reducedMotion) {
  if (reducedMotion.matches || (from.hour === to.hour && from.phase === to.phase)) {
    render(to);
    return () => {};
  }
  render(from);
  let start, frame;
  const step = (now) => {
    start ??= now;
    const t = Math.min(1, (now - start) / DURATION);
    render(between(from, to, t));
    if (t < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
