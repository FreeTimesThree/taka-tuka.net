// Position of sun and moon.

// around 6:00 and 18:00 both are in the sky: this many minutes before and after
const OVERLAP = 5;

const HORIZON = 43; // base line of the top wave row, in percent of the scene height
const APEX = 10;    // center of sun and moon at the highest point

// box: size of the nested <svg> in percent; disc: visible share of its smaller side
const SUN = { width: 20, height: 18, disc: 1 };
const MOON = { width: 20, height: 16, disc: 0.88 };

// vertical center in percent for the progress p (0..1) along the arc, from a body of this radius.
// Rising and setting take the whole overlap: fully below the horizon, half, resting on it.
export function arcCenter(p, radius) {
  const edgeWidth = OVERLAP / (12 * 60);
  const edge = Math.min(p, 1 - p); // distance to the nearer end, negative beyond it
  if (edge < edgeWidth) { return HORIZON - radius * (edge / edgeWidth); }
  const lowest = HORIZON - radius;
  return lowest - (lowest - APEX) * Math.sin((Math.PI * (p - edgeWidth)) / (1 - 2 * edgeWidth));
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

function draw(body, progress, size, view) {
  body.setAttribute('display', progress === null ? 'none' : 'inline');
  if (progress === null) { return; }
  // the drawing keeps its aspect ratio, so narrow screens make it smaller than its box
  const diameter = size.disc * Math.min((size.width / 100) * view.width, (size.height / 100) * view.height);
  const radius = (diameter / view.height) * 50;
  body.setAttribute('x', `${5 + 70 * progress}%`);
  body.setAttribute('y', `${arcCenter(progress, radius) - size.height / 2}%`);
}

export function drawSky(doc, hour) {
  const { sun, moon } = skyState(hour);
  const view = doc.getElementById('pirate-island').getBoundingClientRect();
  draw(doc.getElementById('pi-sun'), sun, SUN, view);
  draw(doc.getElementById('pi-moon'), moon, MOON, view);
}
