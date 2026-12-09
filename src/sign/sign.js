// The "Taka-Tuka" sign on the palm tree opens the settings.
import { cover } from '../shared/overlay.js';

export function setupSign(doc, openSettings) {
  const button = doc.getElementById('sign-button');
  const place = () => cover(button, doc.getElementById('pi-sign'), 44);
  button.addEventListener('click', openSettings);
  addEventListener('resize', place);
  place();
}
