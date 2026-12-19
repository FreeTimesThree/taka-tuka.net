// The glow (see glow.css) only helps those who have not found anything clickable yet:
// the first click on something clickable switches it off for good.
import { GLOW } from '../timing-configuration.js';

export function setupGlow(doc) {
  // when and how often it pulses is in timing-configuration.js; glow.css only says what it looks like
  const pulses = GLOW.starts.map((start) => `pi-pulse ${GLOW.pulse}s ease-in-out ${start}s ${GLOW.pulses}`);
  doc.documentElement.style.setProperty('--pi-glow-animation', pulses.join(', '));
  doc.addEventListener('click', (event) => {
    if (event.target.closest?.('.overlay, #pi-palm, #pi-pirate, #pi-coconut-hit, #pi-sign-hit')) { doc.documentElement.classList.add('pi-found'); }
  }, { capture: true });
}
