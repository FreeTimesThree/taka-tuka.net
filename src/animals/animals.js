// Fish, shark fins and the shark show up now and then.
import { SHARK_GAP, TIMING } from '../timing-configuration.js';

// fish: jump in an arc
const jump = [
  [20, 190, -65], [55, 90, -40], [100, 50, 0], [145, 90, 40], [180, 190, 65],
].map(([x, y, r], i) => ({ transform: `translate(${x}px, ${y}px) rotate(${r}deg)`, opacity: i % 4 ? 1 : 0 }));

// fin: surface, swim along for a bit, dive
const swim = [
  { transform: 'translate(50px, 100px)', opacity: 1 },
  { transform: 'translate(70px, 0px)', opacity: 1, offset: 0.2 },
  { transform: 'translate(160px, 0px)', opacity: 1, offset: 0.8 },
  { transform: 'translate(180px, 100px)', opacity: 1 },
];

// shark: flat arc, head first out of the water and back in
const arc = [
  { transform: 'rotate(-110deg)', opacity: 1 },
  { transform: 'rotate(110deg)', opacity: 1 },
];

// what the animals do; how long and how often is in timing-configuration.js
// - roams: appears at a random place along the water
// - bigShark: shark and front fin never show up together (see SHARK_GAP)
// - cues: [sound, share of the duration, volume] for sounds while it moves
// a fish splashes where it leaves the water and where it comes back
const splashes = [['splash', 0.12, 0.6], ['splash', 0.86, 1]];
const ANIMALS = {
  'pi-fish1': { frames: jump, roams: true, cues: splashes },
  'pi-fish2': { frames: jump, roams: true, cues: splashes },
  'pi-fin1': { frames: swim, cues: [['fin', 0.05]] },
  'pi-fin2': { frames: swim, bigShark: true, cues: [['fin', 0.05]] },
  'pi-shark': { frames: arc, bigShark: true, cues: [['shark_splash', 0.05, 0.6], ['shark_splash', 0.9]] },
};

// `sound` is optional; an animal can have `cues`: [name, share of its time, volume] for sounds while it moves
export function createScheduler(doc, reducedMotion, sound) {
  let sharkFreeAt = 0;

  return function nowAndThen(id, frames, duration, minPause, maxPause, { roams = false, bigShark = false, cues = [] } = {}) {
    const animal = doc.getElementById(id);
    const wait = () => setTimeout(appear, 1000 * (minPause + Math.random() * (maxPause - minPause)));
    function appear() {
      if (reducedMotion.matches || doc.hidden) { return wait(); }
      if (bigShark) {
        const remaining = sharkFreeAt - Date.now();
        if (remaining > 0) { return setTimeout(appear, remaining); }
        sharkFreeAt = Date.now() + duration + 1000 * SHARK_GAP;
      }
      if (roams) { animal.setAttribute('x', `${5 + Math.random() * 60}%`); }
      for (const [name, at, gain] of cues) { setTimeout(() => sound?.play(name, { gain }), at * duration); }
      animal.firstElementChild.animate(frames, { duration }).onfinish = wait;
    }
    wait();
  };
}

export function startAnimals(doc, reducedMotion, sound) {
  const nowAndThen = createScheduler(doc, reducedMotion, sound);
  for (const [id, { frames, ...options }] of Object.entries(ANIMALS)) {
    const { duration, pause } = TIMING[id];
    nowAndThen(id, frames, duration * 1000, ...pause, options);
  }
}
