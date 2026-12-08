import { startAnimals } from './animals.js';
import { currentDate, currentHour } from './clock.js';
import { applyDarkness, collectColors, darkness } from './darkness.js';
import { drawMoon, moonPhase } from './moon.js';
import { setupPirate } from './pirate.js';
import { drawSky } from './sky.js';
import { playTransition } from './transition.js';

const colors = collectColors(document.getElementById('pirate-island'));

let shown; // the state on screen

function render(state) {
  const { hour, phase } = state;
  shown = state;
  drawSky(document, hour);
  drawMoon(document, phase);
  applyDarkness(colors, darkness(hour));
}

// the moment to show; `hash` can override time and date
const moment = (hash, now = new Date()) => ({
  hour: currentHour(hash, now),
  phase: moonPhase(currentDate(hash, now)),
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const now = new Date();
let stop = playTransition(moment('', now), moment(location.hash, now), render, reducedMotion);
addEventListener('hashchange', () => {
  stop();
  stop = playTransition(shown, moment(location.hash), render, reducedMotion);
});
setInterval(() => render(moment(location.hash)), 60_000);
// rising and setting depend on the shape of the window
addEventListener('resize', () => render(shown));
startAnimals(document, reducedMotion);
setupPirate(document);
