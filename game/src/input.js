// Keyboard + mouse input. Tracks held keys, mouse position in canvas pixels,
// and routes clicks to HUD buttons first, gameplay second. No audio anywhere.
import { W, H } from './config.js';

export function createInput(canvas, onButton, onPlayClick) {
  const input = {
    keys: new Set(),
    mouse: { x: W / 2, y: H / 2, down: false },
    // Remembers the last click position so X / right-click can aim a pass.
    lastClick: { x: W / 2, y: H / 2 },
  };

  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  };

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (!e.repeat) input.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  window.addEventListener('blur', () => input.keys.clear());

  canvas.addEventListener('mousemove', (e) => {
    input.mouse = { ...toCanvas(e), down: input.mouse.down };
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvas(e);
    input.mouse = { ...p, down: true };
    input.lastClick = p;
    // HUD buttons eat the click; otherwise it is a gameplay action.
    if (!onButton(p.x, p.y)) onPlayClick(p.x, p.y, e.button);
  });
  canvas.addEventListener('mouseup', () => { input.mouse.down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return input;
}

export function axis(input, neg, pos) {
  return (input.keys.has(pos) ? 1 : 0) - (input.keys.has(neg) ? 1 : 0);
}

export function pressed(input, ...names) {
  return names.some((n) => input.keys.has(n));
}
