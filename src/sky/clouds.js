// One to three clouds drift across the sky from right to left, slowly. They keep coming.
// A click on a cloud darkens it for a moment (easter egg).
import { CLOUDS } from '../timing-configuration.js';

const SLOTS = ['pi-cloud1', 'pi-cloud2', 'pi-cloud3']; // drawings that can be in the sky at the same time

const HORIZON = 0.43; // of the height of the scene
const TOP = 0.06; // highest and lowest height of a cloud
const LOWEST = 0.34;

// the way of one cloud over a window of this size, as animation frames; `rand` is for the tests
export function drift(width, height, rand = Math.random) {
  const usual = Math.min(width * (0.14 + rand() * 0.12), height * 0.5);
  const flip = rand() < 0.5 ? -1 : 1; // some look the other way round
  const y = height * (TOP + rand() * (LOWEST - TOP));
  // the closer to the horizon, the farther away: smaller and slower
  const far = 1 - (y / height - TOP) / (HORIZON - TOP);
  const share = 0.4 + 0.6 * far;
  const size = Math.max(40, usual * share); // width of the cloud on screen
  const scale = size / 200;
  const speed = (0.012 + rand() * 0.012) * share; // px per ms
  const frames = [width + size, -size].map((x) => ({ transform: `translate(${x}px, ${y}px) scale(${flip * scale}, ${scale})` }));
  return { frames, duration: Math.min(200000, Math.max(40000, (width + 2 * size) / speed)) };
}

export function startClouds(doc, reducedMotion, rand = Math.random) {
  const scene = doc.getElementById('pirate-island');
  const animations = new Set();

  function fly(cloud, onItsWay) {
    const { width, height } = scene.getBoundingClientRect();
    const { frames, duration } = drift(width, height, rand);
    cloud.setAttribute('display', 'inline');
    const animation = cloud.firstElementChild.animate(frames, { duration, easing: 'linear' });
    if (onItsWay) {
      animation.currentTime = rand() * duration * 0.9;
    }
    if (reducedMotion.matches) {
      animation.pause();
    }
    animations.add(animation);
    animation.onfinish = () => {
      animations.delete(animation);
      cloud.setAttribute('display', 'none');
      setTimeout(() => fly(cloud, false), 3000 + rand() * 30000);
    };
  }

  // a click darkens the cloud and it gets light again (the CSS number --pi-cloud-dim, see clouds.css)
  for (const id of SLOTS) {
    const cloud = doc.getElementById(id);
    cloud.addEventListener('click', () => {
      // darker than it is just now (during a storm the clouds are dark already), and back to what it was
      const now = parseFloat(getComputedStyle(cloud).getPropertyValue('--pi-cloud-dim')) || 1;
      cloud.animate(
        [{ '--pi-cloud-dim': now }, { '--pi-cloud-dim': now * CLOUDS.dim, offset: 0.3 }, { '--pi-cloud-dim': now }],
        { duration: 1000 * CLOUDS.flash, easing: 'ease-in-out' },
      );
    });
  }

  // one is always in the sky at the start, the others with a good chance
  SLOTS.forEach((id, i) => {
    const cloud = doc.getElementById(id);
    if (i === 0 || rand() < 0.6) {
      fly(cloud, true);
    } else {
      setTimeout(() => fly(cloud, false), 3000 + rand() * 30000);
    }
  });

  // with the animation switched off the clouds stand still where they are
  doc.addEventListener('motionchange', () => {
    for (const animation of animations) {
      if (reducedMotion.matches) {
        animation.pause();
      } else {
        animation.play();
      }
    }
  });
}
