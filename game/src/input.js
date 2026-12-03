// Ojek Kilat — keyboard input. Arrow keys or WASD to ride, P to pause.
export function createInput() {
  const keys = new Set();
  const down = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  };
  const up = (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);

  return {
    get throttle() {
      return keys.has('ArrowUp') || keys.has('w') ? 1 : 0;
    },
    get brake() {
      return keys.has('ArrowDown') || keys.has('s') ? 1 : 0;
    },
    get steer() {
      const left = keys.has('ArrowLeft') || keys.has('a') ? 1 : 0;
      const right = keys.has('ArrowRight') || keys.has('d') ? 1 : 0;
      return right - left;
    },
    get boost() {
      return keys.has(' ') || keys.has('Shift') ? 1 : 0;
    },
    pressed(key) {
      return keys.has(key);
    },
    consume(key) {
      keys.delete(key);
    },
  };
}
