// Render: night stadium, floodlit pitch, players, ball, layered lighting.
// Three value clusters: dim indigo stands, mid green pitch, high-contrast
// players/ball with warm/cyan rim light. Lighting pass: offscreen dark layer,
// destination-out holes at the floodlights, lighter glows on top.
import { BALL_R, GOAL, GOAL_CY, H, PITCH, PLAYER_R, TEAMS, TOWERS, W } from './config.js';

let lightCanvas = null;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#05071A');
  sky.addColorStop(0.55, '#0B1030');
  sky.addColorStop(1, '#070A20');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Stands: dark bands with the crowd light-sea.
  ctx.fillStyle = '#0A0E26';
  ctx.fillRect(0, 0, W, 100);
  ctx.fillRect(0, 668, W, 52);
  ctx.fillRect(0, 100, 76, 568);
  ctx.fillRect(1204, 100, 76, 568);
  for (const d of state.crowd) {
    ctx.globalAlpha = d.a;
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Floodlight towers: pole + lamp head + halo.
  for (const t of TOWERS) {
    ctx.strokeStyle = '#1B2340';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y + 46);
    ctx.lineTo(t.x, t.y);
    ctx.stroke();
    const glow = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, 60);
    glow.addColorStop(0, 'rgba(255,214,130,0.85)');
    glow.addColorStop(0.35, 'rgba(255,190,90,0.28)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE9B0';
    ctx.fillRect(t.x - 16, t.y - 6, 32, 12);
  }
}

function drawPitch(ctx) {
  const g = ctx.createLinearGradient(PITCH.x, 0, PITCH.x + PITCH.w, 0);
  g.addColorStop(0, '#1E7A38');
  g.addColorStop(1, '#1A6B31');
  ctx.fillStyle = g;
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  // Mowing stripes.
  for (let i = 0; i < 14; i++) {
    if (i % 2 === 0) continue;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.fillRect(PITCH.x + (i * PITCH.w) / 14, PITCH.y, PITCH.w / 14, PITCH.h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  // Halfway line, centre circle and spot.
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, GOAL_CY, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, GOAL_CY, 5, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes, goal areas, penalty spots, corner arcs.
  for (const left of [true, false]) {
    const x0 = left ? PITCH.x : PITCH.x + PITCH.w;
    const s = left ? 1 : -1;
    ctx.strokeRect(left ? x0 : x0 - 168, GOAL_CY - 150, 168, 300);
    ctx.strokeRect(left ? x0 : x0 - 72, GOAL_CY - 96, 72, 192);
    ctx.beginPath();
    ctx.arc(x0 + s * 118, GOAL_CY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x0 + s * 168, GOAL_CY - 150, 14, left ? 0 : Math.PI / 2, left ? Math.PI / 2 : Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x0 + s * 168, GOAL_CY + 150, 14, left ? -Math.PI / 2 : Math.PI, left ? 0 : Math.PI * 1.5);
    ctx.stroke();
  }
  for (const [cx, cy] of [[PITCH.x, PITCH.y], [PITCH.x + PITCH.w, PITCH.y], [PITCH.x, PITCH.y + PITCH.h], [PITCH.x + PITCH.w, PITCH.y + PITCH.h]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawGoals(ctx) {
  for (const left of [true, false]) {
    const x0 = left ? PITCH.x : PITCH.x + PITCH.w;
    const gx = left ? x0 - GOAL.depth : x0;
    // Net: faint grid inside the goal mouth.
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(gx, GOAL_CY - GOAL.half + (i * GOAL.half * 2) / 6);
      ctx.lineTo(gx + GOAL.depth, GOAL_CY - GOAL.half + (i * GOAL.half * 2) / 6);
      ctx.stroke();
    }
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + (i * GOAL.depth) / 4, GOAL_CY - GOAL.half);
      ctx.lineTo(gx + (i * GOAL.depth) / 4, GOAL_CY + GOAL.half);
      ctx.stroke();
    }
    // Frame: posts + crossbar, bright white.
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(gx, GOAL_CY - GOAL.half);
    ctx.lineTo(gx, GOAL_CY + GOAL.half);
    ctx.moveTo(gx, GOAL_CY - GOAL.half);
    ctx.lineTo(x0, GOAL_CY - GOAL.half);
    ctx.moveTo(gx, GOAL_CY + GOAL.half);
    ctx.lineTo(x0, GOAL_CY + GOAL.half);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    for (const py of [GOAL_CY - GOAL.half, GOAL_CY + GOAL.half]) {
      ctx.beginPath();
      ctx.arc(x0, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPlayer(ctx, state, p) {
  const team = TEAMS[p.team];
  const jersey = p.role === 'GK' ? team.gk : team.color;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + PLAYER_R - 2, PLAYER_R, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: team colour, dark base on the lower half, rim light on the upper.
  ctx.fillStyle = jersey;
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.arc(p.x, p.y + 4, PLAYER_R - 2, 0, Math.PI);
  ctx.fill();
  const rim = p.team === 'amber' ? 'rgba(255,214,130,0.95)' : 'rgba(140,230,255,0.95)';
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(p.x, p.y, PLAYER_R - 1.5, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();
  // Direction tick: the asymmetric nose that makes the silhouette readable.
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(p.x + p.fx * (PLAYER_R + 6), p.y + p.fy * (PLAYER_R + 6));
  ctx.lineTo(p.x + p.fx * (PLAYER_R - 2) - p.fy * 5, p.y + p.fy * (PLAYER_R - 2) + p.fx * 5);
  ctx.lineTo(p.x + p.fx * (PLAYER_R - 2) + p.fy * 5, p.y + p.fy * (PLAYER_R - 2) - p.fx * 5);
  ctx.closePath();
  ctx.fill();
  // Shirt number.
  ctx.fillStyle = p.role === 'GK' ? '#FFFFFF' : '#14100A';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, p.y + 0.5);
  // Controlled player: white ring + marker arrow.
  if (state.controlled === p && (state.mode === 'playing' || state.shotMode)) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_R + 6, 0, Math.PI * 2);
    ctx.stroke();
    const bob = Math.sin(state.time * 5) * 3;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - PLAYER_R - 20 + bob);
    ctx.lineTo(p.x - 8, p.y - PLAYER_R - 30 + bob);
    ctx.lineTo(p.x + 8, p.y - PLAYER_R - 30 + bob);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBall(ctx, state) {
  const ball = state.ball;
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i];
    ctx.globalAlpha = (i / ball.trail.length) * 0.25;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(t.x, t.y, BALL_R * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + BALL_R + 2, BALL_R, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C8CDD6';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Pentagon dots + highlight so the ball reads at a glance.
  ctx.fillStyle = '#1B2340';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x - 5, ball.y - 4, 1.8, 0, Math.PI * 2);
  ctx.arc(ball.x + 5, ball.y + 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(ball.x - 3, ball.y - 3, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawLighting(ctx, state) {
  if (!lightCanvas) {
    lightCanvas = document.createElement('canvas');
    lightCanvas.width = W;
    lightCanvas.height = H;
  }
  const lc = lightCanvas.getContext('2d');
  lc.clearRect(0, 0, W, H);
  lc.globalCompositeOperation = 'source-over';
  lc.fillStyle = 'rgba(5,7,20,0.58)';
  lc.fillRect(0, 0, W, H);
  lc.globalCompositeOperation = 'destination-out';
  for (const t of TOWERS) {
    const hole = lc.createRadialGradient(t.x, t.y, 40, t.x, t.y, 430);
    hole.addColorStop(0, 'rgba(0,0,0,1)');
    hole.addColorStop(0.7, 'rgba(0,0,0,0.85)');
    hole.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = hole;
    lc.beginPath();
    lc.arc(t.x, t.y, 430, 0, Math.PI * 2);
    lc.fill();
  }
  const bg = lc.createRadialGradient(state.ball.x, state.ball.y, 6, state.ball.x, state.ball.y, 130);
  bg.addColorStop(0, 'rgba(0,0,0,0.95)');
  bg.addColorStop(1, 'rgba(0,0,0,0)');
  lc.fillStyle = bg;
  lc.beginPath();
  lc.arc(state.ball.x, state.ball.y, 130, 0, Math.PI * 2);
  lc.fill();
  ctx.drawImage(lightCanvas, 0, 0);
  // Warm floodlight wash + cool glow around the ball.
  ctx.globalCompositeOperation = 'lighter';
  for (const t of TOWERS) {
    const wash = ctx.createRadialGradient(t.x, t.y, 10, t.x, t.y, 300);
    wash.addColorStop(0, 'rgba(255,190,90,0.10)');
    wash.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = wash;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 300, 0, Math.PI * 2);
    ctx.fill();
  }
  const ballGlow = ctx.createRadialGradient(state.ball.x, state.ball.y, 4, state.ball.x, state.ball.y, 80);
  ballGlow.addColorStop(0, 'rgba(140,225,255,0.12)');
  ballGlow.addColorStop(1, 'rgba(140,225,255,0)');
  ctx.fillStyle = ballGlow;
  ctx.beginPath();
  ctx.arc(state.ball.x, state.ball.y, 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

export function drawScene(ctx, state) {
  drawBackground(ctx, state);
  drawPitch(ctx);
  drawGoals(ctx);
  // Pass hint: dashed line from carrier to the intended receiver.
  if (state.passHint) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(state.ball.x, state.ball.y);
    ctx.lineTo(state.passHint.x, state.passHint.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(state.passHint.x, state.passHint.y, PLAYER_R + 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of state.players) drawPlayer(ctx, state, p);
  drawBall(ctx, state);
  drawLighting(ctx, state);
}
