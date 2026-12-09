// The dialog with a short text and links.
// An entry is { name, text, links: [[label, url]] } or { name, entries: [...] }.

const links = (list) => list.map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join('');

// a blank line starts a new paragraph, a single line break stays a line break; indentation is dropped
export const paragraphs = (text) =>
  text.split(/\n\s*\n/)
    .map((block) => block.split('\n').map((line) => line.trim()).filter(Boolean).join('\n'))
    .filter(Boolean)
    .map((block) => `<p>${block}</p>`)
    .join('');

const describe = (entry) =>
  `<h2 id="info-title">${entry.name}</h2>` +
  (entry.entries
    ? entry.entries.map((e) => `<h3>${e.name}</h3>${paragraphs(e.text)}${links(e.links)}`).join('')
    : `${paragraphs(entry.text)}${links(entry.links)}`);

export function showDialog(doc, entry) {
  doc.getElementById('info-content').innerHTML = describe(entry);
  doc.getElementById('info-dialog').showModal();
}

export function setupDialog(doc) {
  const dialog = doc.getElementById('info-dialog');
  // a click beside the dialog closes it
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) { dialog.close(); }
  });
}
