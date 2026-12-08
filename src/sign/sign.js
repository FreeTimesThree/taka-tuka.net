// The "free x 3" sign on the palm tree, about the organisation freetimesthree.
import { showDialog } from '../shared/dialog.js';
import { cover } from '../shared/overlay.js';

export const organisation = {
  name: 'free × 3',
  text: 'Free and open source. Free of tracking. Free of ads. The home of my projects that keep these three promises.',
  links: [['freetimesthree on Codeberg', 'https://codeberg.org/freetimesthree']],
};

export function setupSign(doc) {
  const button = doc.getElementById('sign-button');
  const place = () => cover(button, doc.getElementById('pi-sign'), 44);
  button.addEventListener('click', () => showDialog(doc, organisation));
  addEventListener('resize', place);
  place();
}
