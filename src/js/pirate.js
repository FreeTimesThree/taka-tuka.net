// The skull hidden behind the palm tree.

export function setupPirate(doc) {
  const palm = doc.getElementById('pi-palm');
  const pirate = doc.getElementById('pi-pirate');
  // mouse: hover rolls it out, click rolls it back
  palm.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') pirate.classList.add('pi-lying');
  });
  // touch has no hover: every tap toggles
  palm.addEventListener('click', (e) => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') pirate.classList.toggle('pi-lying');
    else pirate.classList.remove('pi-lying');
  });
}
