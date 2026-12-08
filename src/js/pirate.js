// The skull hidden behind the palm tree.

export function setupPirate(doc) {
  const palm = doc.getElementById('pi-palm');
  const pirate = doc.getElementById('pi-pirate');
  // every click or tap rolls it out or back; not every browser says what kind of pointer clicked
  palm.addEventListener('click', () => pirate.classList.toggle('pi-lying'));
  // with a mouse, hovering rolls it out as well
  palm.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') pirate.classList.add('pi-lying');
  });
}
