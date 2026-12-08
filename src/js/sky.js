// Position of sun and moon.

// around 6:00 and 18:00 both are in the sky: this many minutes before and after
const OVERLAP = 5;

// arc from left (p = 0) to right (p = 1), starting and ending at the horizon; values in percent
export function arcPosition(p, height) {
  return { x: 5 + 70 * p, y: 42 - 32 * Math.sin(Math.PI * p) - height / 2 };
}

// how far along its arc each body is, or null while it is not in the sky;
// during the overlap the values are slightly below 0 (rising) or above 1 (setting)
export function skyState(hour) {
  const minutes = Math.round(hour * 60);
  const sunUp = minutes >= 6 * 60 - OVERLAP && minutes <= 18 * 60 + OVERLAP;
  const moonUp = minutes >= 18 * 60 - OVERLAP || minutes <= 6 * 60 + OVERLAP;
  const night = ((hour + 6) % 24) / 12; // 0 at 18:00, 1 at 6:00
  return {
    sun: sunUp ? (hour - 6) / 12 : null,
    // shortly before 18:00 the moon is just below the start of its arc
    moon: moonUp ? (night > 1.5 ? night - 2 : night) : null,
  };
}

function draw(body, progress, height) {
  body.setAttribute('display', progress === null ? 'none' : 'inline');
  if (progress === null) return;
  const { x, y } = arcPosition(progress, height);
  body.setAttribute('x', `${x}%`);
  body.setAttribute('y', `${y}%`);
}

export function drawSky(doc, hour) {
  const { sun, moon } = skyState(hour);
  draw(doc.getElementById('pi-sun'), sun, 18);
  draw(doc.getElementById('pi-moon'), moon, 16);
}
