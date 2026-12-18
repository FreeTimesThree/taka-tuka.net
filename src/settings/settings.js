// The dialog behind the "Taka-Tuka" sign: description and version. The animation and sound switches are
// two buttons at the top right of the page.
import { version } from '../../package.json'; // the one place where the version is kept
import { showDialog } from '../shared/dialog.js';

const about = {
  name: 'The taka-tuka Island',
  text: `
  The taka-tuka island is an imaginary island of the famous writer Astrid Lindgren in her Novel about Pippi Långstrump.

  This little spot in the internet has been mine for quite some time and I started in 2026 to use it as a showcase for small private side projects. I hope you enjoy the sight as much as I enjoyed building it.
  
  I am a web developer with several years of experience who always was a fan of Pippi Långstrump. If you find the skull on the island and click on it, you will jump to my own website and get a fuller picture.

  I feel very strongly about open source software and private data protection. So on this island nobody tracks you and there are no ads.
  
  At the end of 2026 I started to move my projects under the umbrella of "FreeTimesThree" where I want software to be free and open source, free of tracking and free of ads.
  
  You can check out the links below to get more info on this project and FreeTimesThree`,
  links: [
    ['taka-tuka repository', 'https://github.com/FreeTimesThree/taka-tuka.net'],
    ['FreeTimesThree', 'https://github.com/FreeTimesThree']
  ],
};

// `motionQuery` is the system setting "reduce motion"; it only decides the starting value of the animation switch
export function setupSettings(doc, motionQuery, sound) {
  const state = { animation: !motionQuery.matches, sound: false };
  const dialog = doc.getElementById('settings-dialog');
  const get = (id) => doc.getElementById(id);

  get('app-version').textContent = version;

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

  get('setting-about').addEventListener('click', () => showDialog(doc, about));
  // not modal, so Escape does not close it by itself
  dialog.addEventListener('keydown', (e) => { if (e.key === 'Escape') { dialog.close(); } });

  return {
    reducedMotion,
    // the sign opens the panel and closes it again
    toggle() {
      if (dialog.open) { return dialog.close(); }
      dialog.show();
    },
    close: () => dialog.close(),
  };
}
