// How long the animals take and how long they stay away. All times are in seconds.
// - duration: how long the movement takes
// - pause: shortest and longest wait before the next appearance
export const TIMING = {
  'pi-fish1': { duration: 1.6, pause: [9, 20] },
  'pi-fish2': { duration: 1.9, pause: [10, 32] },
  'pi-fin1': { duration: 5, pause: [13, 35] },
  'pi-fin2': { duration: 6, pause: [18, 40] },
  'pi-shark': { duration: 3.2, pause: [30, 65] },
};

// shark and front fin (pi-fin2) never show up together: at least this long after the other one has finished
export const SHARK_GAP = 10;

// the seagull flocks, in seconds (speed in pixels per second)
export const GULLS = {
  first: [25, 35], // wait before the first flock after loading
  pause: [35, 90], // wait before the next flock, counted from when the last gull has gone
  crossing: [6, 14], // how long one gull needs for the way across the window: shortest and longest
  speed: 110, // the way across takes window width / speed, but within the limits of `crossing`
  birds: [2, 4], // fewest and most gulls in a flock
  stagger: [0.3, 1], // how much later each gull follows the one before
  wingBeat: 0.42, // one swing of the wings, up or down
};

// the glow on palm, sign and chest that shows what can be clicked, in seconds
export const GLOW = {
  starts: [2, 8, 16], // after loading, it lights up in these rounds
  pulses: 3, // how often it lights up in each round
  pulse: .6, // one pulse, from dark to bright and back
};

// the coconuts on the palm (easter egg), in seconds
export const COCONUTS = {
  regrow: 30, // after the last click on the palm top, the missing coconuts hang there again
  growth: 4, // how long a coconut takes to grow back to full size
  fall: 0.45, // from the palm to the sand
  roll: 1.1, // on the sand to the water (the first two coconuts)
  bee: 6, // the insect flies away to the right (day)
};

// the clouds (easter egg), in seconds
export const CLOUDS = {
  flash: 3, // a clicked cloud turns dark and light again
  dim: 0.7, // how dark it gets at the most (1 = not at all)
};

// the storm (easter egg), in seconds
export const STORM = {
  clicks: [4, 9], // so many clicks on the clouds bring the rain (a number from this range is drawn each time) ...
  window: 45, // ... if they come within this time; older clicks are forgotten
  rain: [12, 20], // how long it rains
  fade: 4, // the sky gets dark and the rain starts, and the other way round
  sky: 0.55, // how dark the sky gets (0 to 1)
  clouds: 0.55, // how dark the clouds get (1 = not at all)
  bolt: 0.5, // how long a lightning flashes and fades
  gap: 1, // at least this long between two lightnings
};

// the firework of the third coconut (night), in seconds
export const FIREWORKS = {
  shells: 6, // how many rockets are fired one after another
  gap: [0.25, 0.75], // pause between two rockets
  rise: [0.3, 1.3], // a rocket rises to its burst
};
