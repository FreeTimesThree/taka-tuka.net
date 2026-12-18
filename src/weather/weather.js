// The storm, an easter egg: whoever clicks the clouds often enough over some time makes the sky dark and it rains
// for a while. What the sky, the clouds and the rain look like is in weather.css and weather.svg.
import { STORM } from '../timing-configuration.js';

const CLOUDS = ['pi-cloud1', 'pi-cloud2', 'pi-cloud3'];
const between = ([from, to], random) => from + (to - from) * random();

// counts the clicks: a click is forgotten after `window` seconds; when enough are there at once it says so
// and starts again, with a new number to reach
export function createTally({ clicks = STORM.clicks, window = STORM.window, random = Math.random } = {}) {
  const pick = () => Math.round(between(clicks, random));
  let needed = pick();
  let stamps = [];
  return {
    click(seconds) {
      stamps = [...stamps.filter((at) => seconds - at <= window), seconds];
      if (stamps.length < needed) { return false; }
      stamps = [];
      needed = pick();
      return true;
    },
  };
}

export function setupWeather(doc, reducedMotion, random = Math.random) {
  const root = doc.documentElement;
  const storm = doc.getElementById('pi-storm');
  const tally = createTally({ random });
  let raining = false;
  let timer;

  root.style.setProperty('--pi-storm-fade', `${STORM.fade}s`);
  root.style.setProperty('--pi-storm-sky', STORM.sky);
  root.style.setProperty('--pi-storm-clouds', STORM.clouds);

  function stop() {
    if (!raining) { return; }
    clearTimeout(timer);
    root.classList.remove('pi-raining');
    // when the fade is over, the rain is taken out of the page, and clicks count again
    timer = setTimeout(() => {
      storm.setAttribute('display', 'none');
      raining = false;
    }, 1000 * STORM.fade);
  }

  function start() {
    raining = true;
    clearTimeout(timer);
    storm.removeAttribute('display');
    storm.getBoundingClientRect(); // so the fade starts from nothing
    root.classList.add('pi-raining');
    timer = setTimeout(stop, 1000 * between(STORM.rain, random));
  }

  for (const id of CLOUDS) {
    doc.getElementById(id).addEventListener('click', () => {
      if (raining || reducedMotion.matches) { return; }
      if (tally.click(performance.now() / 1000)) { start(); }
    });
  }
  // with the animation switched off nothing falls
  doc.addEventListener('motionchange', () => { if (reducedMotion.matches) { stop(); } });
}
