// World: players, ball physics, AI, goals, match clock, state machine.
// Pure simulation — no drawing, no DOM. Deterministic given the seed.
import { BALL_R, GOAL, GOAL_CY, MATCH_SECONDS, PITCH, PLAYER_R, SPEEDS, clamp, dist } from './config.js';
import { mulberry32 } from './random.js';

const CX = PITCH.x + PITCH.w / 2;

// Formation spots. Amber defends the left goal and attacks right; Cyan mirrors.
function formation(team) {
  const left = team === 'amber';
  const gx = left ? PITCH.x + 36 : PITCH.x + PITCH.w - 36;
  const dx = left ? PITCH.x + 260 : PITCH.x + PITCH.w - 260;
  const fx = left ? PITCH.x + 480 : PITCH.x + PITCH.w - 480;
  return [
    { role: 'GK', num: 1, x: gx, y: GOAL_CY },
    { role: 'DF', num: 2, x: dx, y: 220 },
    { role: 'DF', num: 3, x: dx, y: 548 },
    { role: 'FW', num: 9, x: fx, y: 300 },
    { role: 'FW', num: 10, x: fx, y: 468 },
  ];
}

export function createGame(seed = 1) {
  const rng = mulberry32(seed);
  const state = {
    seed, rng,
    mode: 'menu', // menu | playing | paused | goal | fulltime
    score: { amber: 0, cyan: 0 },
    clock: MATCH_SECONDS,
    banner: null, // { team, t }
    lastConceded: 'cyan',
    shots: { amber: 0, cyan: 0 },
    poss: { amber: 0, cyan: 0 }, // seconds of ball ownership
    players: [],
    ball: { x: CX, y: GOAL_CY, vx: 0, vy: 0, owner: null, lastTouch: 'amber', trail: [] },
    controlled: null,
    stamina: 100,
    stealCd: 0, shotCd: 0, shieldT: 0,
    howto: false,
    frozen: false, // deterministic screenshot mode: render, never step
    shotMode: null,
    passHint: null, // { x, y, t } dashed pass line
    crowd: [],
    time: 0,
  };
  // Night-stand crowd: pre-seeded light dots in the stands bands.
  const cols = ['#FFD27A', '#FFE9B0', '#9FE8FF', '#FFFFFF', '#FF9A5C'];
  for (let i = 0; i < 650; i++) {
    const band = rng();
    let x, y;
    if (band < 0.42) { x = 6 + rng() * 1268; y = 6 + rng() * 88; }
    else if (band < 0.84) { x = 6 + rng() * 1268; y = 672 + rng() * 42; }
    else if (band < 0.92) { x = 4 + rng() * 62; y = 110 + rng() * 548; }
    else { x = 1214 + rng() * 62; y = 110 + rng() * 548; }
    state.crowd.push({ x, y, c: cols[Math.floor(rng() * cols.length)], a: 0.35 + rng() * 0.6, r: 1 + rng() * 1.6 });
  }
  for (const team of ['amber', 'cyan']) {
    for (const spot of formation(team)) {
      state.players.push({
        id: `${team}-${spot.num}`, team, role: spot.role, num: spot.num,
        x: spot.x, y: spot.y, vx: 0, vy: 0,
        fx: team === 'amber' ? 1 : -1, fy: 0,
        home: { x: spot.x, y: spot.y },
      });
    }
  }
  resetKickoff(state, 'amber');
  return state;
}

export function resetKickoff(state, kickTeam) {
  for (const p of state.players) {
    p.x = p.home.x; p.y = p.home.y; p.vx = 0; p.vy = 0;
    p.fx = p.team === 'amber' ? 1 : -1; p.fy = 0;
  }
  // Kicking team's No. 9 takes the ball at the centre spot.
  const kicker = state.players.find((p) => p.team === kickTeam && p.num === 9);
  kicker.x = CX - (kickTeam === 'amber' ? 26 : -26);
  kicker.y = GOAL_CY;
  const ball = state.ball;
  ball.x = CX; ball.y = GOAL_CY; ball.vx = 0; ball.vy = 0;
  ball.owner = kicker; ball.lastTouch = kickTeam; ball.trail = [];
  state.passHint = null;
  state.stamina = 100;
  state.stealCd = 0; state.shotCd = 0; state.shieldT = 0.4;
  switchControl(state);
}

export function switchControl(state) {
  const amber = state.players.filter((p) => p.team === 'amber');
  const target = state.ball.owner && state.ball.owner.team === 'amber'
    ? state.ball.owner
    : amber.reduce((best, p) => (dist(p.x, p.y, state.ball.x, state.ball.y) <
      dist(best.x, best.y, state.ball.x, state.ball.y) ? p : best));
  state.controlled = target;
}

export function startMatch(state) {
  state.score = { amber: 0, cyan: 0 };
  state.clock = MATCH_SECONDS;
  state.shots = { amber: 0, cyan: 0 };
  state.poss = { amber: 0, cyan: 0 };
  state.banner = null;
  state.howto = false;
  resetKickoff(state, 'amber');
  state.mode = 'playing';
}

function toFulltime(state) {
  state.mode = 'fulltime';
  state.banner = null;
}

function scoreGoal(state, team) {
  state.score[team] += 1;
  state.lastConceded = team === 'amber' ? 'cyan' : 'amber';
  state.banner = { team, t: 2.5 };
  state.mode = 'goal';
  const ball = state.ball;
  ball.owner = null;
  ball.vx = 0; ball.vy = 0;
  ball.x = team === 'amber' ? PITCH.x + PITCH.w + 8 : PITCH.x - 8;
  ball.y = GOAL_CY;
}

// Shoot toward (tx, ty). Only the ball carrier (or a first-touch shooter on a
// loose ball) may shoot; repeated calls while the ball is gone are no-ops,
// so mashing shoot can never inflate the score.
export function shoot(state, shooter, tx, ty, power = 920) {
  if (state.mode !== 'playing' || state.shotCd > 0) return false;
  const ball = state.ball;
  const hasBall = ball.owner === shooter;
  const loose = !ball.owner && dist(shooter.x, shooter.y, ball.x, ball.y) < 34;
  if (!hasBall && !loose) return false;
  const d = Math.max(1, dist(ball.x, ball.y, tx, ty));
  ball.vx = ((tx - ball.x) / d) * power;
  ball.vy = ((ty - ball.y) / d) * power;
  ball.owner = null;
  ball.lastTouch = shooter.team;
  state.shots[shooter.team] += 1;
  state.shotCd = 0.45;
  state.shieldT = 0;
  return true;
}

// Pass toward (tx, ty): pick the teammate best aligned with that direction.
export function passBall(state, passer, tx, ty) {
  if (state.mode !== 'playing' || state.shotCd > 0) return false;
  const ball = state.ball;
  const hasBall = ball.owner === passer;
  const loose = !ball.owner && dist(passer.x, passer.y, ball.x, ball.y) < 34;
  if (!hasBall && !loose) return false;
  const mates = state.players.filter((p) => p.team === passer.team && p !== passer);
  const ax = tx - passer.x, ay = ty - passer.y;
  const alen = Math.max(1, Math.hypot(ax, ay));
  let best = null, bestScore = Infinity;
  for (const m of mates) {
    const mx = m.x - passer.x, my = m.y - passer.y;
    const mlen = Math.max(1, Math.hypot(mx, my));
    const cos = (ax * mx + ay * my) / (alen * mlen);
    const score = (1 - cos) * 2 + mlen * 0.001;
    if (cos > 0.2 && score < bestScore) { best = m; bestScore = score; }
  }
  const gx = best ? best.x + best.vx * 0.18 : tx;
  const gy = best ? best.y + best.vy * 0.18 : ty;
  const d = Math.max(1, dist(ball.x, ball.y, gx, gy));
  const speed = best ? 640 : 520;
  ball.vx = ((gx - ball.x) / d) * speed;
  ball.vy = ((gy - ball.y) / d) * speed;
  ball.owner = null;
  ball.lastTouch = passer.team;
  state.shotCd = 0.3;
  state.passHint = best ? { x: best.x, y: best.y, t: 0.6 } : null;
  return true;
}

function steer(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d > 4) {
    p.vx = (dx / d) * speed; p.vy = (dy / d) * speed;
    p.fx = dx / d; p.fy = dy / d;
  } else { p.vx = 0; p.vy = 0; }
  p.x = clamp(p.x + p.vx * dt, PITCH.x + PLAYER_R, PITCH.x + PITCH.w - PLAYER_R);
  p.y = clamp(p.y + p.vy * dt, PITCH.y + PLAYER_R, PITCH.y + PITCH.h - PLAYER_R);
}

function aiMove(state, p, dt) {
  const ball = state.ball;
  const myGoalX = p.team === 'amber' ? PITCH.x : PITCH.x + PITCH.w;
  const atkGoalX = p.team === 'amber' ? PITCH.x + PITCH.w : PITCH.x;
  const dir = p.team === 'amber' ? 1 : -1;
  let tx, ty, speed = SPEEDS.ai;

  if (p.role === 'GK') {
    tx = myGoalX + (p.team === 'amber' ? 34 : -34);
    ty = clamp(ball.y, GOAL_CY - 95, GOAL_CY + 95);
    const incoming = p.team === 'amber' ? ball.vx < -260 : ball.vx > 260;
    if (!ball.owner && incoming && Math.abs(ball.x - myGoalX) < 360) {
      tx = ball.x; ty = ball.y; speed = SPEEDS.dive;
    }
  } else if (ball.owner === p) {
    // Dribble at the goal; shoot once in range.
    tx = atkGoalX; ty = GOAL_CY + (state.rng() - 0.5) * 30;
    speed = SPEEDS.ai * 0.92;
    const d = dist(p.x, p.y, atkGoalX, GOAL_CY);
    if (d < 350) shoot(state, p, atkGoalX, GOAL_CY + (state.rng() * 90 - 45), 880);
  } else if (ball.owner && ball.owner.team === p.team) {
    tx = clamp(p.home.x + dir * 150 + (ball.x - CX) * 0.25, PITCH.x + 30, PITCH.x + PITCH.w - 30);
    ty = clamp(p.home.y + (ball.y - GOAL_CY) * 0.3, PITCH.y + 30, PITCH.y + PITCH.h - 30);
  } else {
    // Defend: the two closest outfielders press the carrier, the rest hold shape.
    const carrier = ball.owner || ball;
    const mates = state.players
      .filter((q) => q.team === p.team && q.role !== 'GK')
      .sort((a, b) => dist(a.x, a.y, carrier.x, carrier.y) - dist(b.x, b.y, carrier.x, carrier.y));
    if (mates.indexOf(p) < 2) {
      tx = carrier.x; ty = carrier.y; speed = SPEEDS.ai * 1.05;
    } else {
      tx = clamp(p.home.x + (ball.x - CX) * 0.3, PITCH.x + 30, PITCH.x + PITCH.w - 30);
      ty = clamp(p.home.y + (ball.y - GOAL_CY) * 0.35, PITCH.y + 30, PITCH.y + PITCH.h - 30);
    }
  }
  steer(p, tx, ty, speed, dt);
}

function stepBall(state, dt) {
  const ball = state.ball;
  if (ball.owner) {
    const o = ball.owner;
    ball.x = o.x + o.fx * 20;
    ball.y = o.y + o.fy * 20;
    ball.vx = 0; ball.vy = 0;
    return;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const fr = Math.exp(-1.1 * dt);
  ball.vx *= fr; ball.vy *= fr;
  if (Math.hypot(ball.vx, ball.vy) < 12) { ball.vx = 0; ball.vy = 0; }
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 10) ball.trail.shift();

  // Goal-line: inside the mouth it is a goal, outside it bounces softly.
  if (ball.x < PITCH.x - 2) {
    if (Math.abs(ball.y - GOAL_CY) < GOAL.half - 2) return scoreGoal(state, 'cyan');
    ball.x = PITCH.x - 2; ball.vx = Math.abs(ball.vx) * 0.55;
  }
  if (ball.x > PITCH.x + PITCH.w + 2) {
    if (Math.abs(ball.y - GOAL_CY) < GOAL.half - 2) return scoreGoal(state, 'amber');
    ball.x = PITCH.x + PITCH.w + 2; ball.vx = -Math.abs(ball.vx) * 0.55;
  }
  // Soft arcade bounce off the touchlines — no dead-ball states.
  if (ball.y < PITCH.y + BALL_R) { ball.y = PITCH.y + BALL_R; ball.vy = Math.abs(ball.vy) * 0.6; }
  if (ball.y > PITCH.y + PITCH.h - BALL_R) { ball.y = PITCH.y + PITCH.h - BALL_R; ball.vy = -Math.abs(ball.vy) * 0.6; }
  // Goal posts: small circles that deflect the ball.
  for (const px of [PITCH.x, PITCH.x + PITCH.w]) {
    for (const py of [GOAL_CY - GOAL.half, GOAL_CY + GOAL.half]) {
      const d = dist(ball.x, ball.y, px, py);
      if (d < BALL_R + 5 && d > 0.01) {
        const nx = (ball.x - px) / d, ny = (ball.y - py) / d;
        ball.x = px + nx * (BALL_R + 5);
        ball.y = py + ny * (BALL_R + 5);
        const dot = ball.vx * nx + ball.vy * ny;
        if (dot < 0) {
          ball.vx -= 1.7 * dot * nx;
          ball.vy -= 1.7 * dot * ny;
        }
      }
    }
  }
}

function stepPlayers(state, input, dt) {
  const c = state.controlled;
  // Controlled player: WASD / arrows, Shift sprint on the stamina bar.
  let mx = 0, my = 0;
  if (input) {
    mx = (input.keys.has('d') || input.keys.has('ArrowRight') ? 1 : 0) - (input.keys.has('a') || input.keys.has('ArrowLeft') ? 1 : 0);
    my = (input.keys.has('s') || input.keys.has('ArrowDown') ? 1 : 0) - (input.keys.has('w') || input.keys.has('ArrowUp') ? 1 : 0);
  }
  const sprinting = input && input.keys.has('Shift') && state.stamina > 1 && (mx !== 0 || my !== 0);
  const speed = (sprinting ? SPEEDS.sprint : SPEEDS.walk) * (state.ball.owner === c ? 0.88 : 1);
  state.stamina = clamp(state.stamina + (sprinting ? -28 : 15) * dt, 0, 100);
  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    c.vx = (mx / len) * speed; c.vy = (my / len) * speed;
    c.fx = mx / len; c.fy = my / len;
    c.x = clamp(c.x + c.vx * dt, PITCH.x + PLAYER_R, PITCH.x + PITCH.w - PLAYER_R);
    c.y = clamp(c.y + c.vy * dt, PITCH.y + PLAYER_R, PITCH.y + PITCH.h - PLAYER_R);
  } else { c.vx = 0; c.vy = 0; }

  for (const p of state.players) {
    if (p !== c) aiMove(state, p, dt);
  }
  // Separation so players never stack into one blob.
  const ps = state.players;
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j];
      const d = dist(a.x, a.y, b.x, b.y);
      if (d < PLAYER_R * 2 && d > 0.01) {
        const push = (PLAYER_R * 2 - d) / 2;
        const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
      }
    }
  }
}

function stepPossession(state, input, dt) {
  const ball = state.ball;
  // Loose-ball pickup (keepers snatch fast balls, everyone else needs it slow).
  if (!ball.owner) {
    for (const p of state.players) {
      const reach = p.role === 'GK' ? 34 : 26;
      const spd = Math.hypot(ball.vx, ball.vy);
      if (dist(p.x, p.y, ball.x, ball.y) < reach && (spd < 520 || p.role === 'GK')) {
        ball.owner = p;
        ball.lastTouch = p.team;
        state.shieldT = 0.35;
        switchControl(state);
        break;
      }
    }
  }
  // Tackle: the nearest opponent of the carrier steals, then a cooldown stops
  // ping-pong steals. A fresh receiver is shielded briefly.
  if (ball.owner && state.stealCd <= 0 && state.shieldT <= 0) {
    const o = ball.owner;
    let thief = null, best = 27;
    for (const p of state.players) {
      if (p.team === o.team) continue;
      const d = dist(p.x, p.y, o.x, o.y);
      if (d < best) { best = d; thief = p; }
    }
    if (thief) {
      ball.owner = thief;
      ball.lastTouch = thief.team;
      state.stealCd = 0.9;
      state.shieldT = 0.4;
      switchControl(state);
    }
  }
  if (ball.owner) state.poss[ball.owner.team] += dt;
  if (state.passHint) {
    state.passHint.t -= dt;
    if (state.passHint.t <= 0) state.passHint = null;
  }
}

export function stepGame(state, input, dt) {
  state.time += dt;
  if (state.mode === 'goal') {
    state.banner.t -= dt;
    if (state.banner.t <= 0) {
      if (state.clock <= 0) toFulltime(state);
      else { resetKickoff(state, state.lastConceded); state.mode = 'playing'; }
    }
    return;
  }
  if (state.mode !== 'playing') return;
  state.clock -= dt;
  if (state.clock <= 0) {
    state.clock = 0;
    toFulltime(state);
    return;
  }
  state.stealCd = Math.max(0, state.stealCd - dt);
  state.shotCd = Math.max(0, state.shotCd - dt);
  state.shieldT = Math.max(0, state.shieldT - dt);
  stepPlayers(state, input, dt);
  stepBall(state, dt);
  if (state.mode === 'playing') stepPossession(state, input, dt);
}

export function possessionPct(state) {
  const total = state.poss.amber + state.poss.cyan;
  if (total < 1) return { amber: 50, cyan: 50 };
  return {
    amber: Math.round((state.poss.amber / total) * 100),
    cyan: Math.round((state.poss.cyan / total) * 100),
  };
}
