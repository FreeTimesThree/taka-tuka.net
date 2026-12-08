// Moon phase and the shape of the lit part.

export const CYCLE = 29.530588853;             // days
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a known new moon
const SOFTNESS = 1.75;                         // blur of the terminator, 0 = sharp

// 0 = new moon, 0.5 = full moon (approximation with a uniform cycle)
export function moonPhase(date) {
  const p = ((date - NEW_MOON) / 86_400_000 / CYCLE) % 1;
  return (p + 1) % 1;
}

// 1 within a day of new moon, fading to 0 until two days away
function paleness(phase) {
  const days = Math.min(phase, 1 - phase) * CYCLE;
  return Math.min(1, Math.max(0, 2 - days));
}

// how to draw a phase (as seen from the northern hemisphere)
export function moonShape(phase) {
  const c = Math.cos(2 * Math.PI * phase);
  const pale = paleness(phase);
  return {
    // rectangle reaching beyond the disc, so that only the terminator gets soft
    path: `M50 6 V-20 H120 V120 H50 V94 A${44 * Math.abs(c)} 44 0 0 ${c > 0 ? 0 : 1} 50 6 Z`,
    // softest at half moon, sharp at full moon
    blur: SOFTNESS * Math.abs(Math.sin(2 * Math.PI * phase)),
    // waxing is lit on the right, waning is mirrored
    transform: phase > 0.5 ? 'translate(100 0) scale(-1 1)' : '',
    litOpacity: 1 - pale,
    // a very pale full moon, so that the sky is not empty at new moon
    paleOpacity: 0.16 * pale,
  };
}

export function drawMoon(doc, phase) {
  const { path, blur, transform, litOpacity, paleOpacity } = moonShape(phase);
  const shape = doc.getElementById('pi-moon-shape');
  shape.setAttribute('d', path);
  shape.setAttribute('transform', transform);
  doc.getElementById('pi-moon-blur').setAttribute('stdDeviation', blur);
  doc.getElementById('pi-moon-lit').setAttribute('opacity', litOpacity);
  doc.getElementById('pi-moon-pale').setAttribute('opacity', paleOpacity);
}
