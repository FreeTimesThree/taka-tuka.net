// The glow (see glow.css) only helps those who have not found anything clickable yet:
// the first click on something clickable switches it off for good.
export function setupGlow(doc) {
  doc.addEventListener('click', (event) => {
    if (event.target.closest?.('.overlay, #pi-palm, #pi-pirate')) { doc.documentElement.classList.add('pi-found'); }
  }, { capture: true });
}
