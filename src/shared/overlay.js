// The scene is hidden from screen readers, so real buttons lie on top of what can be clicked.

// lays a button over a part of the scene, big enough to tap
export function cover(button, target, minimum) {
  const { x, y, width, height } = target.getBoundingClientRect();
  const size = Math.max(minimum, width, height);
  Object.assign(button.style, {
    left: `${x + width / 2 - size / 2}px`,
    top: `${y + height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
  });
}
