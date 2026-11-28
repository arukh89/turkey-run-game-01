// Keyboard and mouse input for Featherbreak: WASD or arrows steer Pecky the turkey, the mouse
// aims the feather dash (click or Space), Enter starts, P pauses, R restarts.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_DASH = 4;
export const ACTION_RESTART = 8;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);

export function createInput(target, view) {
  const held = { left: false, right: false, up: false, down: false };
  let actions = 0;
  const mouse = { x: view.width / 2, y: view.height / 2 };

  function setMouse(event) {
    const rect = target.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * view.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * view.height;
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (UP.has(event.code)) held.up = true;
    else if (DOWN.has(event.code)) held.down = true;
    else if (event.code === 'Space') { if (!event.repeat) actions |= ACTION_DASH; }
    else if (event.code === 'Enter') { if (!event.repeat) actions |= ACTION_CONFIRM; }
    else if (event.code === 'KeyP' || event.code === 'Escape') { if (!event.repeat) actions |= ACTION_PAUSE; }
    else if (event.code === 'KeyR') { if (!event.repeat) actions |= ACTION_RESTART; }
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
    else if (UP.has(event.code)) held.up = false;
    else if (DOWN.has(event.code)) held.down = false;
  });
  window.addEventListener('blur', () => {
    held.left = held.right = held.up = held.down = false;
  });
  target.addEventListener('pointermove', setMouse);
  target.addEventListener('pointerdown', (event) => {
    setMouse(event);
    actions |= ACTION_DASH | ACTION_CONFIRM;
  });

  return {
    /** Steering vector from held keys, each axis -1, 0 or 1. */
    move() {
      return {
        x: (held.right ? 1 : 0) - (held.left ? 1 : 0),
        y: (held.down ? 1 : 0) - (held.up ? 1 : 0),
      };
    },
    /** Mouse position in logical view coordinates: the dash aims at it. */
    mouse() {
      return mouse;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
