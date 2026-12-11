// The three coconuts on the palm are an easter egg. A click on them takes one, right to left:
// the first two roll into the water on the right, the third bursts on the sand.
// By day an insect flies out of it to the right, at night a firework shoots into the sky.
// The coconuts grow back some time after the last click; until then a click does nothing.
import { COCONUTS } from '../timing-configuration.js';

const SVG = 'http://www.w3.org/2000/svg';
const SAND = { centerX: 300, bottom: 520, halfWidth: 300, height: 130 }; // the dome of the island
const SPARKS = ['#ff4d4d', '#ffd93b', '#4dd2ff', '#7dff6a', '#ff7ad9', '#ffffff', '#ff9a3c'];
const GRAVITY = 360; // how fast the sparks bend down, in island units per second squared (for a flight of one second)
const SHELL = ['#c8915a', '#8b5a2b', '#ffffff'];

// height of the sand at this place, in island units
export const sandY = (x) => SAND.bottom - SAND.height * Math.sqrt(Math.max(0, 1 - ((x - SAND.centerX) / SAND.halfWidth) ** 2));

const at = (x, y, angle = 0, scale = 1) => `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`;

// falls from the palm onto the sand and rolls down to the water on its side (1: right, -1: left).
// The frames are shifts from where the nut hangs.
export function rollFrames(nut, side, { fall = COCONUTS.fall, roll = COCONUTS.roll } = {}) {
  const sink = 0.3;
  const total = fall + roll + sink;
  const edge = side > 0 ? 575 : 25; // where the sand meets the water
  const ground = (x) => sandY(x) - nut.r * 0.95; // the middle of the nut while it rolls along the dome of the island
  const steps = 10;
  const frames = [{ transform: at(0, 0), offset: 0, easing: 'ease-in' }, { transform: at(0, ground(nut.x) - nut.y), offset: fall / total }];
  for (let i = 1; i <= steps; i++) {
    const x = nut.x + (edge - nut.x) * (i / steps) ** 1.4;
    const turned = ((x - nut.x) / nut.r) * (180 / Math.PI);
    frames.push({ transform: at(x - nut.x, ground(x) - nut.y, turned), offset: (fall + roll * (i / steps)) / total });
  }
  const last = frames.at(-1).transform;
  frames.push({ transform: `${last} translate(${side * 12}px, 30px)`, opacity: 0, offset: 1 });
  frames[frames.length - 2].opacity = 1;
  return { frames, duration: 1000 * total, water: (fall + roll) / total };
}

export function setupCoconuts(doc, reducedMotion, isDay, sound) {
  const island = doc.getElementById('pi-island');
  const hit = doc.getElementById('pi-coconut-hit');
  const nuts = [...doc.querySelectorAll('.pi-nut')].sort((a, b) => a.dataset.take - b.dataset.take);
  let taken = 0;
  let growing;

  const shape = (nut) => {
    const circle = nut.firstElementChild;
    return { x: +circle.getAttribute('cx'), y: +circle.getAttribute('cy'), r: +circle.getAttribute('r') };
  };
  const hide = (nut) => nut.setAttribute('display', 'none');
  const ripe = () => hit.classList.toggle('pi-ripe', taken < nuts.length);
  const make = (name, attributes) => {
    const element = doc.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) { element.setAttribute(key, value); }
    island.append(element);
    return element;
  };
  // an animation that removes its element when it is over
  const once = (element, frames, options) => {
    const animation = element.animate(frames, { fill: 'forwards', ...options });
    animation.onfinish = () => element.remove();
  };

  // pieces of the shell fly off
  function crack({ x, y }) {
    for (let i = 0; i < 8; i++) {
      const angle = -Math.PI * (0.1 + 0.8 * Math.random());
      const reach = 25 + Math.random() * 45;
      const piece = make('circle', { cx: x, cy: y, r: 3 + Math.random() * 3, fill: SHELL[i % SHELL.length] });
      once(piece, [
        { transform: 'translate(0px, 0px)', opacity: 1 },
        { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach - 20}px)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${Math.cos(angle) * reach * 1.4}px, ${Math.sin(angle) * reach + 25}px)`, opacity: 0 },
      ], { duration: 700, easing: 'ease-out' });
    }
  }

  // by day: an insect rises out of the nut and flies away to the right, out of the window
  function bee({ x, y }) {
    const unit = island.getScreenCTM();
    const edge = (doc.defaultView.innerWidth - unit.e) / unit.a + 60; // right edge of the window, in island units
    const body = doc.getElementById('pi-bee');
    body.setAttribute('display', 'inline');
    sound?.play('bee');
    const steps = 16;
    const frames = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      return { transform: at(x + (edge - x) * t ** 1.3, y - 70 * Math.sin(Math.min(1, t * 3) * Math.PI / 2) + Math.sin(t * Math.PI * 9) * 14 * t - 25 * t, 0, 1.7) };
    });
    const wings = [...body.querySelectorAll('.pi-bee-wing')].map((wing, i) =>
      wing.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.2)' }], { duration: 70, iterations: Infinity, direction: 'alternate', delay: -35 * i }));
    body.animate(frames, { duration: 1000 * COCONUTS.bee, easing: 'linear' }).onfinish = () => {
      body.setAttribute('display', 'none');
      wings.forEach((wing) => wing.cancel());
    };
  }

  // at night: sparks shoot into the sky, bend over and fall, like thrown. Each flies along a parabola,
  // which is a quadratic curve: start, the point halfway up the launch line, and where it lands.
  function firework({ x, y }) {
    sound?.play('firework');
    const count = 8 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const angle = (-(25 + (130 * (i + Math.random() * 0.6)) / count) * Math.PI) / 180;
      const speed = 380 + Math.random() * 140;
      const dx = Math.cos(angle) * speed;
      const dy = Math.sin(angle) * speed;
      const spark = make('path', {
        d: `M${x} ${y} q${dx / 2} ${dy / 2} ${dx} ${dy + GRAVITY / 2}`, pathLength: 1, fill: 'none', stroke: SPARKS[i % SPARKS.length],
        'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': '0.5 3',
      });
      once(spark, [
        { strokeDashoffset: 0.5, opacity: 1 },
        { strokeDashoffset: -0.6, opacity: 1, offset: 0.7 },
        { strokeDashoffset: -1, opacity: 0 },
      ], { duration: 1000 * COCONUTS.fireworks, easing: 'ease-out' });
    }
  }

  function burst(nut) {
    const { x, y, r } = shape(nut);
    const rest = { y: sandY(x) - r * 0.95 - y };
    const fall = 1000 * COCONUTS.fall;
    nut.animate([
      { transform: at(0, 0), easing: 'ease-in' },
      { transform: at(0, rest.y), offset: 0.7 },
      { transform: at(0, rest.y, 0, 1.5), opacity: 0 },
    ], { duration: fall * 1.4 }).onfinish = () => hide(nut);
    setTimeout(() => sound?.play('wood_knock', { gain: 1.2 }), fall * 0.98);
    setTimeout(() => {
      const spot = { x, y: y + rest.y };
      crack(spot);
      (isDay() ? bee : firework)(spot);
    }, fall * 0.98);
  }

  function roll(nut, side) {
    const { frames, duration, water } = rollFrames(shape(nut), side);
    nut.animate(frames, { duration, easing: 'linear' }).onfinish = () => hide(nut);
    setTimeout(() => sound?.play('wood_knock', { gain: 0.9 }), 1000 * COCONUTS.fall * 0.98);
    setTimeout(() => sound?.play('splash', { gain: 0.6 }), duration * water);
  }

  function take() {
    const nut = nuts[taken++];
    ripe();
    clearTimeout(growing);
    growing = setTimeout(grow, 1000 * COCONUTS.regrow);
    if (reducedMotion.matches) { return hide(nut); }
    if (nut.dataset.way === 'burst') { burst(nut); }
    else { roll(nut, nut.dataset.way === 'right' ? 1 : -1); }
  }

  // all missing coconuts hang on the palm again
  function grow() {
    for (const nut of nuts.slice(0, taken)) {
      nut.removeAttribute('display');
      if (!reducedMotion.matches) { nut.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 1000 * COCONUTS.growth, easing: 'ease-out' }); }
    }
    if (!reducedMotion.matches) { sound?.play('grow'); } // a whistle rising while they grow
    taken = 0;
    ripe();
  }

  hit.addEventListener('click', () => { if (taken < nuts.length) { take(); } });
  ripe();
}
