// The storm, an easter egg: whoever clicks the clouds often enough over some time makes the sky dark and it rains
// for a while. What the sky, the clouds and the rain look like is in weather.css and weather.svg.
// While it rains, a click on a cloud lets a lightning strike the palm tree.
import { STORM } from '../timing-configuration.js';

const SVG = 'http://www.w3.org/2000/svg';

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

// the points of a lightning from `from` to `to`: a zigzag that wobbles sideways a little more in the middle,
// and a branch that leaves it somewhere and ends before it gets anywhere
export function boltPoints(from, to, random = Math.random, steps = 9) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const side = { x: -dy / length, y: dx / length }; // sideways, at a right angle to the way
  const main = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const sway = i === 0 || i === steps ? 0 : (random() - 0.5) * length * 0.16 * Math.sin(t * Math.PI);
    return { x: from.x + dx * t + side.x * sway, y: from.y + dy * t + side.y * sway };
  });
  const start = main[Math.floor(steps * (0.3 + random() * 0.3))];
  const turn = (random() < 0.5 ? -1 : 1) * (0.35 + random() * 0.3);
  const branch = Array.from({ length: 4 }, (_, i) => {
    const t = (i / 3) * 0.32;
    const wobble = i === 0 ? 0 : (random() - 0.5) * length * 0.05;
    return {
      x: start.x + (dx + side.x * length * turn) * t + side.x * wobble,
      y: start.y + (dy + side.y * length * turn) * t + side.y * wobble,
    };
  });
  return { main, branch };
}

const line = (points) => `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;

export function setupWeather(doc, reducedMotion, sound, random = Math.random) {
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
    sound?.setRain(false);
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
    sound?.setRain(true);
    timer = setTimeout(stop, 1000 * between(STORM.rain, random));
  }

  // a lightning from the cloud to the top of the palm tree: the sky flashes, the bolt stays a moment and fades
  let lastBolt = -Infinity;
  function strike(cloud) {
    const now = performance.now() / 1000;
    if (now - lastBolt < STORM.gap) { return; }
    lastBolt = now;
    sound?.play('thunder', { delay: 0.3 }); // the sound comes a moment after the flash
    const above = cloud.getBoundingClientRect();
    const target = doc.getElementById('pi-coconut-hit').getBoundingClientRect();
    const hit = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
    // it leaves from under the clicked cloud if that gives a steep bolt; for a cloud far to the side or low at the horizon
    // it would lie flat, so it comes from the top edge of the window instead (never from the middle of the sky)
    const bottom = above.bottom - above.height * 0.2;
    const middle = above.x + above.width / 2;
    const steep = hit.y - bottom > 120 && Math.abs(middle - hit.x) < (hit.y - bottom) * 0.9;
    const start = steep ? { x: middle, y: bottom } : { x: hit.x + Math.max(-hit.y * 0.5, Math.min(hit.y * 0.5, middle - hit.x)), y: -10 };
    const { main, branch } = boltPoints(start, hit, random);
    const make = (name, attributes) => {
      const element = doc.createElementNS(SVG, name);
      for (const [key, value] of Object.entries(attributes)) { element.setAttribute(key, value); }
      doc.getElementById('pirate-island').append(element);
      return element;
    };
    const duration = 1000 * STORM.bolt;
    const fade = (element, frames, time = duration) => {
      element.animate(frames, { duration: time, easing: 'ease-out', fill: 'forwards' }).onfinish = () => element.remove();
    };
    const flash = make('rect', { width: '100%', height: '100%', fill: '#ffffff', opacity: 0 });
    fade(flash, [{ opacity: 0 }, { opacity: 0.85, offset: 0.08 }, { opacity: 0.15, offset: 0.25 }, { opacity: 0.55, offset: 0.35 }, { opacity: 0 }]);
    for (const [points, width] of [[main, 4], [branch, 2.5]]) {
      const bolt = make('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      // a wide, faint line under a thin white one
      for (const [stroke, size, opacity] of [['#bcd4ff', width * 4, 0.45], ['#ffffff', width, 1]]) {
        const path = doc.createElementNS(SVG, 'path');
        for (const [key, value] of Object.entries({ d: line(points), stroke, 'stroke-width': size, opacity })) { path.setAttribute(key, value); }
        bolt.append(path);
      }
      fade(bolt, [{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0.3, offset: 0.5 }, { opacity: 0.9, offset: 0.6 }, { opacity: 0 }], duration * 1.4);
    }
  }

  for (const id of CLOUDS) {
    const cloud = doc.getElementById(id);
    cloud.addEventListener('click', () => {
      if (reducedMotion.matches) { return; }
      if (raining) {
        if (root.classList.contains('pi-raining')) { strike(cloud); }
      } else if (tally.click(performance.now() / 1000)) {
        start();
      }
    });
  }
  // with the animation switched off nothing falls
  doc.addEventListener('motionchange', () => { if (reducedMotion.matches) { stop(); } });
}
