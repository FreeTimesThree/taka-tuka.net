// The "Taka-Tuka" sign on the palm tree is an easter egg: a click on it opens the text about the island.
// There is no button, only a click area over the sign (the same text is on the page for screen readers, see about/).
export function setupSign(doc, open) {
  doc.getElementById('pi-sign-hit').addEventListener('click', open);
}
