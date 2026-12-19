// The sign on the palm tree shows the text about the island (about.html, which is on the page for screen readers)
// in a dialog, with the version and the links of the footer. The sign is an easter egg: no button, only a click area.
import { version } from '../../package.json'; // the one place where the version is kept

export function setupAbout(doc) {
  const text = doc.getElementById('about');
  const hit = doc.getElementById('pi-sign-hit');

  function show() {
    const copy = text.cloneNode(true);
    copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    const [title, ...paragraphs] = copy.children;
    title.id = 'info-title'; // the name of the dialog
    const links = [...doc.querySelectorAll('a[data-about]')].map((link) => {
      const own = link.cloneNode(true);
      own.removeAttribute('data-about');
      own.removeAttribute('class'); // in the footer they are seen only with the focus
      return own;
    });
    const info = doc.createElement('p');
    info.className = 'version';
    info.textContent = `This island has version ${version}`;
    doc.getElementById('info-content').replaceChildren(title, ...paragraphs, ...links, info);
    doc.getElementById('info-dialog').showModal();
  }

  hit.addEventListener('click', show);
  return { show };
}
