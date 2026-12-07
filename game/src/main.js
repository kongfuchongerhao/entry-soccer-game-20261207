// Neon Night Derby — glue: loop, buttons, keyboard shortcuts, test hooks.
// Shot mode (?shot=cover|play|climax|end&seed=1) stages a frozen scene and
// sets window.__shotReady once drawn; live play runs the normal loop.
import { H, PITCH, W } from './config.js';
import { createInput } from './input.js';
import { drawHUD } from './hud.js';
import { drawScene } from './render.js';
import { setupShot } from './shots.js';
import { createGame, passBall, shoot, startMatch, stepGame } from './world.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shotName = params.get('shot');
const state = createGame(seed);
let buttons = [];

function render() {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state);
  buttons = drawHUD(ctx, state);
}

function doButton(id) {
  switch (id) {
    case 'start': case 'playAgain': startMatch(state); return true;
    case 'howto': state.howto = true; return true;
    case 'howtoClose': state.howto = false; return true;
    case 'pause':
      if (state.mode === 'playing') { state.mode = 'paused'; return true; }
      return false;
    case 'resume': if (state.mode === 'paused') { state.mode = 'playing'; return true; } return false;
    case 'restart': startMatch(state); return true;
    default: return false;
  }
}

function onButtonClick(x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return doButton(b.id);
  }
  return false;
}

function onPlayClick(x, y, mouseButton) {
  if (state.mode !== 'playing') return;
  const c = state.controlled;
  if (!c) return;
  if (mouseButton === 2) passBall(state, c, x, y);
  else if (mouseButton === 0) shoot(state, c, x, y, 940);
}

const input = createInput(canvas, onButtonClick, onPlayClick);

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === 'p' || key === 'Escape') {
    if (state.mode === 'playing') state.mode = 'paused';
    else if (state.mode === 'paused') state.mode = 'playing';
  } else if (key === 'r') {
    if (state.mode !== 'menu') startMatch(state);
  } else if (key === 'Enter') {
    if (state.mode === 'menu' || state.mode === 'fulltime') startMatch(state);
  } else if (key === ' ') {
    if (state.mode === 'playing' && state.controlled) {
      const goalX = PITCH.x + PITCH.w;
      shoot(state, state.controlled, goalX, 384 + (state.controlled.y > 384 ? -40 : 40), 920);
    }
  } else if (key === 'x') {
    if (state.mode === 'playing' && state.controlled) {
      passBall(state, state.controlled, input.lastClick.x, input.lastClick.y);
    }
  }
});

// Headless-test hooks (read-only state + a few debug actions; no cheats in play).
window.__game = {
  state,
  get buttons() { return buttons; },
  start: () => startMatch(state),
  pause: () => { if (state.mode === 'playing') state.mode = 'paused'; },
  resume: () => { if (state.mode === 'paused') state.mode = 'playing'; },
  restart: () => startMatch(state),
  finish: () => { state.clock = 0.01; },
  clickButton: (id) => {
    const b = buttons.find((x) => x.id === id);
    if (!b) return false;
    return doButton(id);
  },
  shootNow: () => {
    if (state.mode !== 'playing' || !state.controlled) return false;
    return shoot(state, state.controlled, PITCH.x + PITCH.w, 384, 920);
  },
  snapshot: () => ({
    mode: state.mode,
    score: { ...state.score },
    clock: state.clock,
    shots: { ...state.shots },
    ball: { x: state.ball.x, y: state.ball.y, owner: state.ball.owner ? state.ball.owner.id : null },
    players: state.players.length,
    stamina: state.stamina,
  }),
};

try {
  if (shotName) {
    setupShot(state, shotName, seed);
    render();
    window.__shotReady = true;
  } else {
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!state.frozen) stepGame(state, input, dt);
      render();
      requestAnimationFrame(loop);
    };
    render();
    requestAnimationFrame(loop);
  }
} catch (err) {
  window.__shotError = String(err && err.message ? err.message : err);
  throw err;
}
