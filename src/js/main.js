import { startAnimals } from './animals.js';
import { currentDate, currentHour } from './clock.js';
import { applyDarkness, collectColors, darkness } from './darkness.js';
import { drawMoon, moonPhase } from './moon.js';
import { setupPirate } from './pirate.js';
import { drawSky } from './sky.js';

const colors = collectColors(document.getElementById('pirate-island'));

function update() {
  const hour = currentHour(location.search);
  drawSky(document, hour);
  drawMoon(document, moonPhase(currentDate(location.search)));
  applyDarkness(colors, darkness(hour));
}

update();
setInterval(update, 60_000);
startAnimals(document, matchMedia('(prefers-reduced-motion: reduce)'));
setupPirate(document);
