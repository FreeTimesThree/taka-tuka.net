import { startAnimals } from './animals/animals.js';
import { createFlock, startGull } from './animals/gull.js';
import { startClouds } from './sky/clouds.js';
import { currentDate, currentHour } from './sky/clock.js';
import { applyDarkness, collectColors, darkness, glowColor } from './sky/darkness.js';
import { drawMoon, moonPhase } from './sky/moon.js';
import { createSound } from './sounds/sound.js';
import { setupCoconuts } from './coconuts/coconuts.js';
import { setupPirate } from './pirate/pirate.js';
import { setupGlow } from './shared/glow.js';
import { setupDialog } from './shared/dialog.js';
import { setupSettings } from './settings/settings.js';
import { setupAbout } from './about/about.js';
import { setupSign } from './sign/sign.js';
import { drawSky } from './sky/sky.js';
import { playTransition } from './sky/transition.js';
import { setupWeather } from './weather/weather.js';
import { setupTimeDialog } from './time/time-dialog.js';
import { setupTreasure } from './treasure/treasure.js';

const gulls = createFlock(document); // before the colors are collected, so the copies get dark at night too
const colors = collectColors(document.getElementById('pirate-island'));

let shown; // the state on screen
const sound = createSound(document);

function render(state) {
  const { hour, phase } = state;
  shown = state;
  drawSky(document, hour);
  drawMoon(document, phase);
  applyDarkness(colors, darkness(hour));
  sound.setDarkness(darkness(hour));
  document.documentElement.style.setProperty('--pi-glow', glowColor(darkness(hour)));
}

// the moment to show; `hash` can override time and date
const moment = (hash, now = new Date()) => ({
  hour: currentHour(hash, now),
  phase: moonPhase(currentDate(hash, now)),
});

// the animation switch in the settings (it starts off if the system asks for reduced motion)
const settings = setupSettings(document, matchMedia('(prefers-reduced-motion: reduce)'), sound);
const reducedMotion = settings.reducedMotion;
const now = new Date();
let stop = playTransition(moment('', now), moment(location.hash, now), render, reducedMotion);
const catchUp = () => {
  stop();
  stop = playTransition(shown, moment(location.hash), render, reducedMotion);
};
addEventListener('hashchange', catchUp);
// a sleeping computer or a hidden tab does not run the timer below: move to the real time as soon as the page is seen again
document.addEventListener('visibilitychange', () => { if (!document.hidden) { catchUp(); } });
addEventListener('pageshow', (event) => { if (event.persisted) { catchUp(); } });
setInterval(() => render(moment(location.hash)), 60_000);
// rising and setting depend on the shape of the window
addEventListener('resize', () => render(shown));
startClouds(document, reducedMotion);
setupWeather(document, reducedMotion, sound);
startAnimals(document, reducedMotion, sound);
startGull(document, reducedMotion, () => darkness(shown.hour) < 0.6, sound, gulls);
setupPirate(document, sound);
setupCoconuts(document, reducedMotion, () => darkness(shown.hour) < 0.6, sound);
setupTreasure(document, reducedMotion, sound);
// the date and time dialog is an easter egg: a click on the sun or the moon opens it
const timeDialog = setupTimeDialog(document, sound);
for (const id of ['pi-sun', 'pi-moon']) {
  document.getElementById(id).addEventListener('click', timeDialog.toggle);
}
// the sign is another one: it shows the text about the island
const about = setupAbout(document);
setupSign(document, () => {
  sound.play('wood_knock');
  timeDialog.close();
  about.show();
});
setupDialog(document);
setupGlow(document);
