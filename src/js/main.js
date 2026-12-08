import { startAnimals } from './animals.js';
import { currentDate, currentHour } from './clock.js';
import { applyDarkness, collectColors, darkness } from './darkness.js';
import { playIntro } from './intro.js';
import { drawMoon, moonPhase } from './moon.js';
import { setupPirate } from './pirate.js';
import { drawSky } from './sky.js';

const colors = collectColors(document.getElementById('pirate-island'));

function render({ hour, phase }) {
  drawSky(document, hour);
  drawMoon(document, phase);
  applyDarkness(colors, darkness(hour));
}

// the moment to show; `search` can override time and date
const moment = (search, now = new Date()) => ({
  hour: currentHour(search, now),
  phase: moonPhase(currentDate(search, now)),
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const now = new Date();
playIntro(moment('', now), moment(location.search, now), render, reducedMotion);
setInterval(() => render(moment(location.search)), 60_000);
// rising and setting depend on the shape of the window
addEventListener('resize', () => render(moment(location.search)));
startAnimals(document, reducedMotion);
setupPirate(document);
