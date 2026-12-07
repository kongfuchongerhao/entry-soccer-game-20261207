// Deterministic screenshot scenes: ?shot=cover|play|climax|end&seed=1.
// Each stages a fixed, fully-rendered match moment, freezes the simulation,
// and the caller sets window.__shotReady once it is drawn.
import { GOAL_CY, PITCH } from './config.js';
import { mulberry32 } from './random.js';

function place(state, id, x, y, fx = 1, fy = 0) {
  const p = state.players.find((q) => q.id === id);
  p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.fx = fx; p.fy = fy;
}

export function setupShot(state, name, seed = 1) {
  const rng = mulberry32(seed * 7919 + name.length * 131);
  state.shotMode = name;
  state.frozen = true;
  state.mode = name === 'end' ? 'fulltime' : 'playing';
  state.howto = false;
  state.banner = null;
  state.passHint = null;
  const ball = state.ball;
  ball.vx = 0; ball.vy = 0; ball.owner = null; ball.trail = [];

  if (name === 'cover') {
    // Peak live play: 1-0, 01:12, a shot flying at the Cyan goal, both teams
    // packed into the box, keeper diving. Pitch, goals, teams, ball,
    // scoreboard and clock all in frame.
    state.score = { amber: 1, cyan: 0 };
    state.clock = 72;
    state.shots = { amber: 7, cyan: 4 };
    state.poss = { amber: 62, cyan: 48 };
    place(state, 'amber-9', 960, 400, 1, -0.2);
    place(state, 'amber-10', 1010, 500, 1, 0.3);
    place(state, 'amber-2', 820, 300, 1, 0);
    place(state, 'amber-3', 860, 560, 1, 0);
    place(state, 'amber-1', 200, 384, 1, 0);
    place(state, 'cyan-1', 1140, 350, -1, 0.4);
    place(state, 'cyan-2', 1060, 320, -1, 0.2);
    place(state, 'cyan-3', 1080, 470, -1, -0.3);
    place(state, 'cyan-9', 900, 440, -1, 0);
    place(state, 'cyan-10', 780, 380, -1, 0);
    ball.x = 1064; ball.y = 372; ball.vx = 780; ball.vy = -30;
    for (let i = 0; i < 8; i++) ball.trail.push({ x: 1064 - i * 14, y: 372 + i * 2 });
    state.controlled = state.players.find((p) => p.id === 'amber-9');
  } else if (name === 'play') {
    // Core mechanic: dribbling + pass. 0-0, 01:48, controlled Amber forward
    // on the ball at the centre, receiver highlighted, defender closing in.
    state.score = { amber: 0, cyan: 0 };
    state.clock = 108;
    state.shots = { amber: 2, cyan: 1 };
    state.poss = { amber: 30, cyan: 24 };
    place(state, 'amber-9', 560, 384, 1, 0);
    place(state, 'amber-10', 760, 300, 1, -0.2);
    place(state, 'amber-2', 380, 260, 1, 0);
    place(state, 'amber-3', 400, 540, 1, 0);
    place(state, 'amber-1', 130, 384, 1, 0);
    place(state, 'cyan-9', 640, 430, -1, 0.2);
    place(state, 'cyan-10', 820, 470, -1, 0);
    place(state, 'cyan-2', 700, 240, -1, 0);
    place(state, 'cyan-3', 760, 540, -1, 0);
    place(state, 'cyan-1', 1160, 384, -1, 0);
    const c = state.players.find((p) => p.id === 'amber-9');
    state.controlled = c;
    ball.owner = c;
    ball.x = c.x + 20; ball.y = c.y;
    state.passHint = { x: 760, y: 300, t: 60 };
  } else if (name === 'climax') {
    // Climax: a shot on the Amber goal, keeper diving across it.
    // 1-1, 00:18, everything on the line.
    state.score = { amber: 1, cyan: 1 };
    state.clock = 18;
    state.shots = { amber: 9, cyan: 8 };
    state.poss = { amber: 58, cyan: 44 };
    place(state, 'cyan-9', 330, 360, -1, 0.1);
    place(state, 'cyan-10', 380, 470, -1, 0);
    place(state, 'cyan-2', 520, 280, -1, 0);
    place(state, 'cyan-3', 540, 540, -1, 0);
    place(state, 'cyan-1', 1150, 384, -1, 0);
    place(state, 'amber-1', 128, 348, 1, -0.5);
    place(state, 'amber-2', 220, 300, 1, 0.2);
    place(state, 'amber-3', 240, 480, 1, -0.2);
    place(state, 'amber-9', 460, 400, -1, 0);
    place(state, 'amber-10', 560, 320, -1, 0);
    ball.x = 240; ball.y = 356; ball.vx = -820; ball.vy = -40;
    for (let i = 0; i < 8; i++) ball.trail.push({ x: 240 + i * 14, y: 356 - i * 2 });
    state.controlled = state.players.find((p) => p.id === 'amber-2');
  } else if (name === 'end') {
    // Full time, 2-1, result panel, 100% complete — no leftover tasks.
    state.score = { amber: 2, cyan: 1 };
    state.clock = 0;
    state.shots = { amber: 11, cyan: 7 };
    state.poss = { amber: 69, cyan: 51 };
    state.stamina = 62;
    for (const p of state.players) {
      p.x = p.home.x + (rng() - 0.5) * 30;
      p.y = p.home.y + (rng() - 0.5) * 30;
    }
    ball.x = PITCH.x + PITCH.w / 2; ball.y = GOAL_CY;
    state.controlled = state.players.find((p) => p.id === 'amber-9');
  }
  return state;
}
