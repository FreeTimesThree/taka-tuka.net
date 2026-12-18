// Sounds, played with the Web Audio API. Nothing is loaded before the sound is switched on.
// Day: waves, and a call whenever the seagull flies by. Night: quieter waves and crickets. In a storm: rain.

const files = import.meta.glob('./*.mp3', { query: '?url', import: 'default', eager: true });

// how loud each sound plays, set by ear: the files are recorded at very different levels
export const LEVEL = {
  sea: 1, cricket: 1, seagull: 0.6,
  splash: 1, shark_splash: 0.7, fin: 1.2,
  leaf_rustle: 1, wood_creak: 1.3, wood_close: 1.3, wood_knock: 0.9,
  treasure_out: 0.45, treasure_in: 0.6,
  bee: 1, firework: 0.35, grow: 1,
  rain: 0.8, thunder: 0.5,
};

const CLICK = 0.5; // loudness of the tick for the buttons
const NIGHT_SEA = 0.45; // share of the waves that stays at night, so the crickets can be heard
const FADE = 0.5; // seconds constant of fading in and out
const VARIATION = 0.05; // short sounds change their pitch by up to this much, so they do not repeat exactly

// how loud the ambient sounds are, for darkness 0 (day) to 1 (night)
export const ambient = (darkness) => ({
  sea: 1 - (1 - NIGHT_SEA) * darkness,
  cricket: darkness,
});

const EFFECTS = ['splash', 'shark_splash', 'fin', 'leaf_rustle', 'wood_creak', 'wood_close', 'wood_knock', 'treasure_out', 'treasure_in', 'bee', 'firework', 'grow', 'thunder'];

export function createSound(doc) {
  const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  const buffers = new Map(); // name -> promise of the decoded sound
  const ready = new Map(); // name -> decoded sound
  const loops = new Map(); // name -> its gain, once it plays
  const started = new Set(); // names being loaded or playing
  let context, master, enabled = false, darkness = 0, raining = false;

  function load(name) {
    if (!buffers.has(name)) {
      buffers.set(name, fetch(files[`./${name}.mp3`])
        .then((response) => response.arrayBuffer())
        .then((data) => context.decodeAudioData(data))
        .then((buffer) => { ready.set(name, buffer); return buffer; })
        .catch((error) => { console.warn(`sound ${name} not loaded`, error); return null; }));
    }
    return buffers.get(name);
  }

  const fade = (gain, value) => gain.gain.setTargetAtTime(value, context.currentTime, FADE);

  function levels() {
    const now = { ...ambient(darkness), rain: raining ? 1 : 0 };
    for (const [name, gain] of loops) { fade(gain, now[name] * LEVEL[name]); }
  }

  async function loop(name) {
    if (started.has(name)) { return; }
    started.add(name);
    const buffer = await load(name);
    if (!buffer) { return started.delete(name); }
    const gain = context.createGain();
    gain.gain.value = 0;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(master);
    source.start();
    loops.set(name, gain);
    levels();
  }

  // the waves always, the crickets as soon as it gets dark, the seagull's call while it is day, the rain while it rains
  async function startAmbient() {
    await Promise.all([loop('sea'), darkness > 0.02 ? loop('cricket') : null, darkness < 0.98 ? load('seagull') : null, raining ? loop('rain') : null]);
  }

  function play(name, { gain = 1, delay = 0 } = {}) {
    const buffer = ready.get(name);
    if (!enabled || !buffer) { return; }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = 1 + (Math.random() * 2 - 1) * VARIATION;
    const volume = context.createGain();
    volume.gain.value = LEVEL[name] * gain;
    source.connect(volume).connect(master);
    source.start(context.currentTime + delay);
  }

  // a short tick for the buttons, made on the spot instead of loaded
  function click() {
    if (!enabled) { return; }
    const start = context.currentTime;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = 'triangle';
    tone.frequency.value = 1600;
    volume.gain.setValueAtTime(CLICK, start);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.04);
    tone.connect(volume).connect(master);
    tone.start(start);
    tone.stop(start + 0.05);
  }

  function setEnabled(on) {
    enabled = on;
    if (on) {
      if (!AudioContext) {
        return;
      }
      // on an iPhone, sound counts as "playback" and is not muted by the silent switch (Safari 16.4 and later)
      if (navigator.audioSession) {
        navigator.audioSession.type = 'playback';
      }
      if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
      }
      context.resume(); // inside the click on the switch, which the browser needs
      fade(master, 1);
      startAmbient().then(() => Promise.all(EFFECTS.map(load)));
    } else if (context) {
      fade(master, 0);
      // a silent context costs nothing
      setTimeout(() => { if (!enabled) { context.suspend(); } }, 2000);
    }
  }

  // by day or by night: how dark the scene is, 0..1
  function setDarkness(value) {
    darkness = value;
    if (!context) { return; }
    levels();
    if (enabled) {
      startAmbient();
    }
  }

  // the rain sounds while it rains; the file is only loaded when it rains for the first time
  function setRain(on) {
    raining = on;
    if (!context) { return; }
    levels();
    if (enabled && on) { loop('rain'); }
  }

  doc.addEventListener('visibilitychange', () => {
    if (!context || !enabled) {
      return;
    }
    if (doc.hidden) {
      context.suspend();
    }
    else {
      context.resume();
    }
  });

  return { setEnabled, setDarkness, setRain, play, click };
}
