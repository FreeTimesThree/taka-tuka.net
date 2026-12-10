// Two or three seagulls fly across the sky now and then, by day, one behind the other.

const SPEED = 0.11; // px per ms
const BIRDS = 3; // the most that fly together
// the wings swing between up and down around the shoulder
const FLAP = [{ transform: 'rotate(-5deg)' }, { transform: 'rotate(-85deg)' }];

// the way of one flight over a window of this size, as animation frames; `rand` is for the tests
export function flight(width, height, rand = Math.random, options = {}) {
  const {
    direction = rand() < 0.5 ? 1 : -1, // 1: flies to the right
    base = height * (0.12 + rand() * 0.18), // height of the flight
    phase = 0, // moves the up and down
    size: share = 1, // of the usual size
  } = options;
  const size = share * Math.max(24, Math.min(width * 0.039, height * 0.066)); // width of the gull on screen
  const scale = size / 200;
  const from = direction > 0 ? -size : width + size;
  const to = direction > 0 ? width + size : -size;
  const steps = 8;
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const x = from + (to - from) * t;
    const y = base + Math.sin(t * Math.PI * 3 + phase) * height * 0.02;
    return { transform: `translate(${x}px, ${y}px) scale(${direction * scale}, ${scale})` };
  });
  return { frames, duration: Math.min(14000, Math.max(6000, (width + 2 * size) / SPEED)) };
}

// two or three gulls with the same direction and speed, a little later, higher or lower and smaller one after the other
export function flock(width, height, rand = Math.random) {
  const direction = rand() < 0.5 ? 1 : -1;
  const base = height * (0.12 + rand() * 0.14);
  const count = rand() < 0.5 ? 2 : BIRDS;
  let delay = 0;
  return Array.from({ length: count }, (_, i) => {
    if (i > 0) {
      delay += 700 + rand() * 600;
    }
    const bird = flight(width, height, rand, { direction, base: base + (rand() * 2 - 1) * height * 0.04, phase: i * 0.8, size: 1 - 0.06 * i });
    return { ...bird, delay };
  });
}

// the drawing is in the page once; the others are copies of it. Do this before the colors are collected for the night.
export function createFlock(doc) {
  const first = doc.getElementById('pi-gull');
  const gulls = [first];
  while (gulls.length < BIRDS) {
    const copy = first.cloneNode(true);
    copy.removeAttribute('id');
    gulls.at(-1).after(copy);
    gulls.push(copy);
  }
  return gulls;
}

export function startGull(doc, reducedMotion, isDay, sound, gulls) {
  const scene = doc.getElementById('pirate-island');
  const wait = (first) => setTimeout(appear, first ? 8000 + Math.random() * 12000 : 25000 + Math.random() * 45000);

  function appear() {
    if (reducedMotion.matches || doc.hidden || !isDay()) {
      return wait(false);
    }
    const { width, height } = scene.getBoundingClientRect();
    const birds = flock(width, height);
    let flying = birds.length;
    birds.forEach(({ frames, duration, delay }, i) => {
      const gull = gulls[i];
      gull.setAttribute('display', 'inline');
      const wings = [...gull.querySelectorAll('.pi-wing')].map((wing, j) =>
        wing.animate(FLAP, { duration: 420, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay: -60 * j - 130 * i }));
      gull.firstElementChild.animate(frames, { duration, delay, easing: 'linear', fill: 'backwards' }).onfinish = () => {
        wings.forEach((wing) => wing.cancel());
        gull.setAttribute('display', 'none');
        flying -= 1;
        if (flying === 0) {
          wait(false);
        }
      };
    });
    // the first one calls when it comes into view
    setTimeout(() => sound?.play('seagull'), birds[0].duration * 0.12);
  }
  wait(true);
}
