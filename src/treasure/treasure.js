// The treasure chest is the menu: opening it drops one thing per project onto the sand,
// clicking a thing opens a dialog about the project.
import { projects } from './projects.js';

const MOUTH = [175, 398]; // inside the open chest, in island units
const RADIUS = 31; // of a thing

const at = (x, y, angle, scale = 1) => `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`;

// tips over the edge of the chest, drops onto the sand, bounces and rolls to its place
export function fall([x, y, tilt]) {
  const [mouthX, mouthY] = MOUTH;
  const side = x < mouthX ? -1 : 1;
  const landing = mouthX + side * 75;
  const roll = ((x - landing) / RADIUS) * (180 / Math.PI);
  return [
    { transform: at(mouthX, mouthY, tilt - roll - side * 90, 0.5), easing: 'ease-out' },
    { transform: at(mouthX + side * 50, mouthY - 12, tilt - roll - side * 45, 0.8), offset: 0.2, easing: 'ease-in' },
    { transform: at(landing, y, tilt - roll), offset: 0.5, easing: 'ease-out' },
    { transform: at(landing + (x - landing) * 0.2, y - 10, tilt - roll * 0.8), offset: 0.62, easing: 'ease-in' },
    { transform: at(landing + (x - landing) * 0.4, y, tilt - roll * 0.6), offset: 0.72, easing: 'ease-out' },
    { transform: at(x, y, tilt) },
  ];
}

// lays a button over a part of the scene, big enough to tap
function cover(button, target, minimum) {
  const { x, y, width, height } = target.getBoundingClientRect();
  const size = Math.max(minimum, width, height);
  Object.assign(button.style, {
    left: `${x + width / 2 - size / 2}px`,
    top: `${y + height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
  });
}

const links = (list) => list.map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join('');

const describe = (project) =>
  `<h2 id="treasure-title">${project.name}</h2>` +
  (project.entries
    ? project.entries.map((e) => `<h3>${e.name}</h3><p>${e.text}</p>${links(e.links)}`).join('')
    : `<p>${project.text}</p>${links(project.links)}`);

export function setupTreasure(doc, reducedMotion) {
  const nav = doc.getElementById('treasure');
  const chestButton = doc.getElementById('treasure-chest');
  const dialog = doc.getElementById('treasure-dialog');
  const chest = doc.getElementById('pi-chest');
  let open = false;

  const things = projects.map((project) => {
    const group = doc.getElementById(`pi-thing-${project.thing}`);
    const [x, y, tilt] = project.place;
    group.style.transform = at(x, y, tilt);

    const button = doc.createElement('button');
    button.type = 'button';
    button.hidden = true;
    button.setAttribute('aria-label', project.name);
    button.addEventListener('click', () => {
      doc.getElementById('treasure-content').innerHTML = describe(project);
      dialog.showModal();
    });
    const lift = (up) => () => group.firstElementChild.classList.toggle('pi-up', up);
    button.addEventListener('pointerenter', lift(true));
    button.addEventListener('focus', lift(true));
    button.addEventListener('pointerleave', lift(false));
    button.addEventListener('blur', lift(false));
    nav.append(button);
    return { group, button, place: project.place };
  });

  // shows or hides a thing once it has stopped moving
  function settle({ group, button }) {
    group.setAttribute('display', open ? 'inline' : 'none');
    button.hidden = !open;
    if (open) cover(button, group, 36);
  }

  // the thing with the longest way goes first
  const order = [...things].sort((a, b) => Math.abs(b.place[0] - MOUTH[0]) - Math.abs(a.place[0] - MOUTH[0]));

  function move() {
    order.forEach((thing, i) => {
      thing.group.getAnimations?.().forEach((animation) => animation.cancel());
      thing.button.hidden = true;
      if (reducedMotion.matches) {
        settle(thing);
        return;
      }
      thing.group.setAttribute('display', 'inline');
      const duration = 700 + Math.abs(thing.place[0] - MOUTH[0]) * 2;
      const animation = thing.group.animate(fall(thing.place), {
        duration: open ? duration : duration / 2,
        delay: i * (open ? 150 : 50),
        direction: open ? 'normal' : 'reverse',
        fill: 'backwards',
      });
      animation.onfinish = () => settle(thing);
    });
  }

  function placeButtons() {
    cover(chestButton, chest, 48);
    for (const { group, button } of things) if (!button.hidden) cover(button, group, 36);
  }

  chestButton.addEventListener('click', () => {
    open = !open;
    chestButton.setAttribute('aria-expanded', String(open));
    doc.getElementById('pi-chest-closed').setAttribute('display', open ? 'none' : 'inline');
    doc.getElementById('pi-chest-open').setAttribute('display', open ? 'inline' : 'none');
    move();
  });
  // a click beside the dialog closes it
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  addEventListener('resize', placeButtons);
  placeButtons();
}
