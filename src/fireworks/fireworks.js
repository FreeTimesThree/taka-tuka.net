// The firework of the coconut easter egg (night): a salvo of rockets rises from the sand and bursts into
// sparks. Everything is plain SVG in the island: every spark is a path along its flight (a parabola), and a
// short dash that runs along it draws the glowing head, a longer, fainter one the tail.
// The kinds of bursts are inspired by the "Fireworks Simulator" by Caleb Miller (https://codepen.io/MillerTime/pen/XgpNwb); no code is taken from it.
import { FIREWORKS } from '../timing-configuration.js';

const SVG = 'http://www.w3.org/2000/svg';
const COLORS = ['#ff0043', '#14fc56', '#1e7fff', '#e60aff', '#ffbf36'];
const GOLD = '#ffbf36';
const WHITE = '#ffffff';
const SKY = { left: 0, right: 600, top: -430, bottom: -120 }; // where the rockets burst, in island units (the width is the one of the island, unless the window shows more)

const between = ([from, to], random) => from + (to - from) * random();
const pick = (list, random) => list[Math.floor(random() * list.length)];
const around = (count, random, jitter = 0.12) =>
  Array.from({ length: count }, (_, i) => ((i + (random() - 0.5) * jitter * 2) / count) * Math.PI * 2);

// The kinds of bursts. Each gives the sparks (velocity in island units per flight, color), the pull of
// gravity (how far a spark sinks while it flies), the length of the tail (as part of the flight) and the
// time the spark takes, in seconds.
export const SHELLS = {
  // a ball of sparks, every fourth one white
  chrysanthemum(random) {
    const color = pick(COLORS, random);
    return {
      sparks: around(26, random).map((angle, i) => {
        const speed = between([270, 400], random);
        return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color: i % 4 === 0 ? WHITE : color };
      }),
      gravity: 190, tail: 0.3, life: 1.9,
    };
  },
  // a ring seen from a tilted angle, all sparks equally fast
  ring(random) {
    const color = pick(COLORS, random);
    const tilt = random() * Math.PI;
    const flat = between([0.35, 0.6], random);
    return {
      sparks: around(22, random, 0.03).map((angle) => {
        const x = Math.cos(angle) * 330;
        const y = Math.sin(angle) * 330 * flat;
        return { vx: x * Math.cos(tilt) - y * Math.sin(tilt), vy: x * Math.sin(tilt) + y * Math.cos(tilt), color };
      }),
      gravity: 150, tail: 0.28, life: 1.9,
    };
  },
  // slow golden sparks with long tails, which hang down like the branches of a willow
  willow(random) {
    return {
      sparks: around(24, random).map((angle, i) => {
        const speed = between([190, 320], random);
        return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color: i % 6 === 0 ? WHITE : GOLD };
      }),
      gravity: 420, tail: 0.5, life: 3.2,
    };
  },
};

// which kinds fly in which order: every kind once, then random ones
export function chooseShells(count, random = Math.random) {
  const kinds = Object.keys(SHELLS);
  const first = kinds.sort(() => random() - 0.5);
  return Array.from({ length: count }, (_, i) => first[i] ?? pick(Object.keys(SHELLS), random));
}

// the places for the bursts: the width of the sky in equal parts, in random order, so that they do not pile up
export function burstPlaces(count, random = Math.random, sky = SKY) {
  const width = (sky.right - sky.left) / count;
  return Array.from({ length: count }, (_, i) => sky.left + width * (i + random()))
    .sort(() => random() - 0.5)
    .map((x) => ({ x, y: between([sky.top, sky.bottom], random) }));
}

// the quadratic curve of a flight: start, the point halfway up the launch line, and where it lands
const flight = (x, y, vx, vy, gravity) => `M${x} ${y} q${vx / 2} ${vy / 2} ${vx} ${vy + gravity / 2}`;

export function startFireworks({ doc, island, origin, sound, random = Math.random }) {
  const make = (name, attributes) => {
    const element = doc.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) { element.setAttribute(key, value); }
    island.append(element);
    return element;
  };
  const once = (element, frames, options) => {
    const animation = element.animate(frames, { fill: 'forwards', ...options });
    animation.onfinish = () => element.remove();
    return animation;
  };

  // a spark: the faint tail and the bright head run along the same curve
  function spark({ x, y }, { vx, vy, color }, shell) {
    const path = flight(x, y, vx, vy, shell.gravity);
    const run = (width, length, opacity, fade) => {
      const line = make('path', {
        d: path, pathLength: 1, fill: 'none', stroke: color, 'stroke-width': width,
        'stroke-linecap': 'round', 'stroke-dasharray': `${length} 3`, opacity: 0,
      });
      once(line, [
        { strokeDashoffset: length, opacity },
        { strokeDashoffset: -0.2, opacity, offset: fade },
        { strokeDashoffset: -1 - length, opacity: 0 },
      ], { duration: 1000 * shell.life, easing: 'cubic-bezier(0.1, 0.6, 0.4, 1)' });
    };
    run(2, shell.tail, 0.5, 0.65);
    run(4, 0.04, 1, 0.55);
  }

  function burst(place, kind, first) {
    if (first) { sound?.play('firework'); }
    const shell = SHELLS[kind](random);
    const flash = make('circle', { cx: place.x, cy: place.y, r: 40, fill: WHITE });
    once(flash, [{ transform: 'scale(0.3)', opacity: 0.9 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 350, easing: 'ease-out' });
    flash.style.transformOrigin = `${place.x}px ${place.y}px`;
    for (const one of shell.sparks) { spark(place, one, shell); }
  }

  // the rocket rises in a slight curve, slower and slower, and bursts at the top
  function launch(place, kind, first) {
    const bend = between([-30, 30], random);
    const rocket = make('path', {
      d: `M${origin.x} ${origin.y} Q${(origin.x + place.x) / 2 + bend} ${(origin.y + place.y) / 2} ${place.x} ${place.y}`,
      pathLength: 1, fill: 'none', stroke: '#ffe9b0', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '0.14 3', opacity: 0,
    });
    once(rocket, [
      { strokeDashoffset: 0.14, opacity: 1 },
      { strokeDashoffset: -1, opacity: 1, offset: 0.95 },
      { strokeDashoffset: -1.14, opacity: 0 },
    ], { duration: 1000 * between(FIREWORKS.rise, random), easing: 'ease-out' }).onfinish = () => {
      rocket.remove();
      burst(place, kind, first);
    };
  }

  // the bursts use the part of the sky that the window shows, but not more than twice the width of the island
  const unit = island.getScreenCTM();
  const margin = 220;
  const shown = { left: -unit.e / unit.a, right: (doc.defaultView.innerWidth - unit.e) / unit.a, top: -unit.f / unit.d };
  const sky = {
    left: Math.max(shown.left + margin, SKY.left - 300),
    right: Math.min(shown.right - margin, SKY.right + 300),
    top: Math.max(SKY.top, shown.top + margin),
    bottom: SKY.bottom,
  };
  if (sky.right < sky.left) { sky.left = sky.right = (shown.left + shown.right) / 2; }
  if (sky.bottom < sky.top) { sky.top = sky.bottom; }
  const places = burstPlaces(FIREWORKS.shells, random, sky);
  const kinds = chooseShells(FIREWORKS.shells, random);
  let wait = 0;
  places.forEach((place, i) => {
    setTimeout(() => launch(place, kinds[i], i === 0), 1000 * wait);
    wait += between(FIREWORKS.gap, random);
  });
}
