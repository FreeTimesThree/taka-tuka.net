// The dialog with a short text and links.
// An entry is { name, text, links: [[label, url]] } or { name, entries: [...] }.

const links = (list) => list.map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join('');

const describe = (entry) =>
  `<h2 id="info-title">${entry.name}</h2>` +
  (entry.entries
    ? entry.entries.map((e) => `<h3>${e.name}</h3><p>${e.text}</p>${links(e.links)}`).join('')
    : `<p>${entry.text}</p>${links(entry.links)}`);

export function showDialog(doc, entry) {
  doc.getElementById('info-content').innerHTML = describe(entry);
  doc.getElementById('info-dialog').showModal();
}

export function setupDialog(doc) {
  const dialog = doc.getElementById('info-dialog');
  // a click beside the dialog closes it
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
}
