// Position of sun and moon.

// arc from left (p = 0) to right (p = 1), starting and ending at the horizon; values in percent
export function arcPosition(p, height) {
  return { x: 5 + 70 * p, y: 42 - 32 * Math.sin(Math.PI * p) - height / 2 };
}

// which body is visible at this hour, and how far along its arc it is
export function skyState(hour) {
  const isDay = hour >= 6 && hour < 18;
  return { isDay, progress: isDay ? (hour - 6) / 12 : ((hour + 6) % 24) / 12 };
}

function place(body, progress, height) {
  const { x, y } = arcPosition(progress, height);
  body.setAttribute('x', `${x}%`);
  body.setAttribute('y', `${y}%`);
}

export function drawSky(doc, hour) {
  const { isDay, progress } = skyState(hour);
  const sun = doc.getElementById('pi-sun');
  const moon = doc.getElementById('pi-moon');
  sun.setAttribute('display', isDay ? 'inline' : 'none');
  moon.setAttribute('display', isDay ? 'none' : 'inline');
  if (isDay) place(sun, progress, 18);
  else place(moon, progress, 16);
}
