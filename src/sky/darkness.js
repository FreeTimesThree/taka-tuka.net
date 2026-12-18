// Darkens the scene at night.

const NIGHT = '#031030';   // blend color for sea, island, animals
const STRENGTH = 0.65;     // how much things are darkened at night
const ISLAND_STRENGTH = 0.4; // the island with palm and chest stays much brighter than the rest

export const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const toHex = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
export const blend = (from, to, amount) => from.map((v, i) => Math.round(v + (to[i] - v) * amount));

// 0 = day, 1 = night; twilight from 5-7 h and 17-19 h
export function darkness(hour) {
  const x = Math.min(1, Math.max(0, (Math.abs(hour - 12) - 5) / 2));
  return x * x * (3 - 2 * x);
}

// remember the original colors; sun and moon stay bright
export function collectColors(scene) {
  const colors = [];
  scene.querySelectorAll('[fill], [stroke], [stop-color]').forEach((el) => {
    if (el.closest('#pi-sun, #pi-moon, #pi-storm')) { return; }
    for (const attr of ['fill', 'stroke', 'stop-color']) {
      const value = el.getAttribute(attr);
      if (!value || !value.startsWith('#')) { continue; }
      const target = el.dataset.night;
      colors.push({ el, attr, day: toRgb(value), night: toRgb(target || NIGHT), max: target ? 1 : el.closest('#pi-island') ? ISLAND_STRENGTH : STRENGTH });
    }
  });
  return colors;
}

export function applyDarkness(colors, amount) {
  for (const { el, attr, day, night, max } of colors) {
    el.setAttribute(attr, toHex(blend(day, night, amount * max)));
  }
}

const GOLD = toRgb('#ffc800');   // glow of clickable things by day
const ORANGE = toRgb('#ff6a00'); // and at night

// glow color for the given darkness
export const glowColor = (amount) => toHex(blend(GOLD, ORANGE, amount));
