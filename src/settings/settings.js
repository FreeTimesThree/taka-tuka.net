// The animation and sound switches: two buttons at the top right of the page.

// `motionQuery` is the system setting "reduce motion"; it only decides the starting value of the animation switch
export function setupSettings(doc, motionQuery, sound) {
  const state = { animation: !motionQuery.matches, sound: false };
  const get = (id) => doc.getElementById(id);

  const animation = get('setting-animation');
  const soundSwitch = get('setting-sound');

  // the one flag everything else asks: `reducedMotion.matches`
  const reducedMotion = { get matches() { return !state.animation; } };
  const applyAnimation = () => {
    doc.documentElement.classList.toggle('pi-still', !state.animation);
    doc.dispatchEvent(new Event('motionchange')); // for what is moved by the script
  };
  applyAnimation();
  // the two round buttons at the top right; the icon shows the state, aria-pressed tells screen readers
  const show = () => {
    animation.setAttribute('aria-pressed', state.animation);
    soundSwitch.setAttribute('aria-pressed', state.sound);
  };
  show();
  animation.addEventListener('click', () => { state.animation = !state.animation; applyAnimation(); show(); });
  soundSwitch.addEventListener('click', () => { state.sound = !state.sound; sound.setEnabled(state.sound); show(); });

  return { reducedMotion };
}
