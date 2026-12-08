// Moon phase and the shape of the lit part.

export const CYCLE = 29.530588853;             // days
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a known new moon
const SOFTNESS = 1.75;                         // blur of the terminator, 0 = sharp

// 0 = new moon, 0.5 = full moon (approximation with a uniform cycle)
export function moonPhase(date) {
  const p = ((date - NEW_MOON) / 86_400_000 / CYCLE) % 1;
  return (p + 1) % 1;
}

// how to draw a phase (as seen from the northern hemisphere)
export function moonShape(phase) {
  // about a day around new moon: a very pale full moon
  const isNew = Math.min(phase, 1 - phase) < 1 / CYCLE;
  const c = isNew ? -1 : Math.cos(2 * Math.PI * phase);
  return {
    // rectangle reaching beyond the disc, so that only the terminator gets soft
    path: `M50 6 V-20 H120 V120 H50 V94 A${44 * Math.abs(c)} 44 0 0 ${c > 0 ? 0 : 1} 50 6 Z`,
    // softest at half moon, sharp at full moon
    blur: isNew ? 0 : SOFTNESS * Math.abs(Math.sin(2 * Math.PI * phase)),
    // waxing is lit on the right, waning is mirrored
    transform: phase > 0.5 ? 'translate(100 0) scale(-1 1)' : '',
    opacity: isNew ? 0.16 : 1,
  };
}

export function drawMoon(doc, phase) {
  const { path, blur, transform, opacity } = moonShape(phase);
  const shape = doc.getElementById('pi-moon-shape');
  shape.setAttribute('d', path);
  shape.setAttribute('transform', transform);
  doc.getElementById('pi-moon-blur').setAttribute('stdDeviation', blur);
  doc.getElementById('pi-moon-image').setAttribute('opacity', opacity);
}
