// The skull hidden behind the palm tree.

export function setupPirate(doc, sound) {
  const palm = doc.getElementById('pi-palm');
  const pirate = doc.getElementById('pi-pirate');
  // every click or tap rolls it out or back
  palm.addEventListener('click', () => {
    pirate.classList.toggle('pi-lying');
    sound?.play('leaf_rustle');
  });
}
