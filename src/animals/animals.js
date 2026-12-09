// Fish, shark fins and the shark show up now and then.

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

// shark and front fin keep their distance: this many seconds after the other one has finished
export const SHARK_GAP = 10;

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
  // a fish splashes where it leaves the water and where it comes back
  const splashes = [['splash', 0.12, 0.6], ['splash', 0.86, 1]];
  nowAndThen('pi-fish1', jump, 1600, 4, 14, { roams: true, cues: splashes });
  nowAndThen('pi-fish2', jump, 1900, 7, 22, { roams: true, cues: splashes });
  nowAndThen('pi-fin1', swim, 5000, 6, 20, { cues: [['fin', 0.05]] });
  nowAndThen('pi-fin2', swim, 6000, 12, 30, { bigShark: true, cues: [['fin', 0.05]] });
  nowAndThen('pi-shark', arc, 3200, 20, 45, { bigShark: true, cues: [['shark_splash', 0.05, 0.6], ['shark_splash', 0.9]] });
}
