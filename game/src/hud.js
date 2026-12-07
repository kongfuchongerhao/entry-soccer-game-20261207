// HUD: scoreboard, clock, stamina, hints, menus, goal banner, full-time panel.
// Buttons are drawn on the canvas and hit-tested by main.js; every button is
// registered here with an id so the headless test can click each one.
// No emoji anywhere — drawn shapes and text only. Serif titles, mono numbers.
import { GOAL_CY, H, MATCH_SECONDS, PITCH, TEAMS, W } from './config.js';
import { possessionPct } from './world.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const MONO = '"Courier New", monospace';

export function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, list, id, x, y, w, h, label, opts = {}) {
  const hover = opts.hover;
  ctx.fillStyle = opts.fill || '#1A2340';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = opts.accent || '#FFB020';
  ctx.lineWidth = hover ? 3 : 2;
  ctx.stroke();
  ctx.fillStyle = opts.textColor || '#FFFFFF';
  ctx.font = `bold ${opts.size || 20}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  list.push({ id, x, y, w, h });
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6,9,24,0.92)';
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,176,32,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawScoreboard(ctx, state, list) {
  // Top strip: team chips + names, big mono score, mono clock in the middle.
  ctx.fillStyle = 'rgba(5,8,22,0.82)';
  ctx.fillRect(0, 0, W, 88);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, 88, W, 2);
  const cy = 46;
  ctx.textBaseline = 'middle';
  for (const side of ['amber', 'cyan']) {
    const t = TEAMS[side];
    const left = side === 'amber';
    const nameX = left ? 210 : 1010;
    ctx.fillStyle = t.color;
    rr(ctx, left ? 168 : 1028, cy - 13, 26, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#0B0F22';
    ctx.font = `bold 15px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(t.short, left ? 181 : 1041, cy + 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 21px ${SERIF}`;
    ctx.textAlign = left ? 'left' : 'right';
    ctx.fillText(t.name, nameX, cy);
    ctx.fillStyle = t.text;
    ctx.font = `bold 34px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(state.score[side]), left ? 520 : 760, cy + 1);
  }
  // Clock box.
  ctx.fillStyle = '#101736';
  rr(ctx, 585, 18, 110, 56, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#FFE9B0';
  ctx.font = `bold 30px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(fmtClock(state.clock), 640, cy + 1);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = `12px ${MONO}`;
  ctx.fillText('120 SEC', 640, 66);
  // Pause button, top right — only while a match is live or paused.
  if (state.mode === 'playing' || state.mode === 'paused' || state.mode === 'goal') {
    button(ctx, list, 'pause', 1224, 26, 40, 36, 'II', { size: 18, fill: '#101736', accent: 'rgba(255,255,255,0.5)' });
  }
}

function drawStamina(ctx, state) {
  const x = 24, y = H - 34;
  ctx.fillStyle = 'rgba(5,8,22,0.7)';
  rr(ctx, x - 8, y - 8, 216, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 12px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPRINT', x, y + 5);
  ctx.fillStyle = '#1A2340';
  rr(ctx, x + 62, y - 2, 130, 12, 6);
  ctx.fill();
  ctx.fillStyle = state.stamina > 25 ? '#FFB020' : '#FF5A1F';
  if (state.stamina > 0) {
    rr(ctx, x + 62, y - 2, Math.max(10, 130 * (state.stamina / 100)), 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = `12px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText('WASD move · Shift sprint · Space shoot · X pass · P pause', W - 24, y + 5);
}

function drawMenu(ctx, state, list) {
  ctx.fillStyle = 'rgba(4,6,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 110, 600, 480);
  ctx.fillStyle = '#FFE9B0';
  ctx.font = `bold 52px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('NEON NIGHT', 640, 190);
  ctx.fillStyle = '#19D3FF';
  ctx.fillText('DERBY', 640, 248);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `18px ${SERIF}`;
  ctx.fillText('Amber Strikers vs Cyan Tide — 5-a-side under the floodlights', 640, 296);
  ctx.font = `16px ${MONO}`;
  ctx.fillStyle = '#FFC95E';
  ctx.fillText('First to the final whistle wins. 120 seconds.', 640, 326);
  button(ctx, list, 'start', 530, 360, 220, 56, 'START MATCH', { fill: '#FFB020', textColor: '#14100A', accent: '#FFE9B0', size: 22 });
  button(ctx, list, 'howto', 530, 432, 220, 48, 'HOW TO PLAY', { size: 18 });
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = `13px ${MONO}`;
  ctx.fillText('WASD / arrows — move    Shift — sprint    Space / click — shoot', 640, 516);
  ctx.fillText('X / right-click — pass    P / Esc — pause    R — restart', 640, 540);
  if (state.howto) {
    ctx.fillStyle = 'rgba(4,6,18,0.88)';
    ctx.fillRect(0, 0, W, H);
    panel(ctx, 390, 130, 500, 440);
    ctx.fillStyle = '#FFE9B0';
    ctx.font = `bold 30px ${SERIF}`;
    ctx.fillText('HOW TO PLAY', 640, 180);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `16px ${MONO}`;
    const lines = [
      'You control the ringed Amber forward.',
      'Control passes to the Amber player',
      'nearest the ball on every switch.',
      '',
      'WASD / arrows — move',
      'Shift — sprint (drains stamina)',
      'Space / left-click — shoot at goal / cursor',
      'X / right-click — pass toward cursor',
      'P / Esc — pause      R — restart match',
      '',
      'First touch wins loose balls. Tackles are',
      'automatic when you press the carrier.',
      'Keepers dive at fast shots on goal.',
    ];
    lines.forEach((ln, i) => ctx.fillText(ln, 430, 224 + i * 24));
    button(ctx, list, 'howtoClose', 540, 500, 200, 48, 'CLOSE', { size: 18 });
  }
}

function drawPaused(ctx, list) {
  ctx.fillStyle = 'rgba(4,6,18,0.66)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 440, 220, 400, 260);
  ctx.fillStyle = '#FFE9B0';
  ctx.font = `bold 40px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 290);
  button(ctx, list, 'resume', 520, 330, 240, 52, 'RESUME', { fill: '#FFB020', textColor: '#14100A', accent: '#FFE9B0', size: 20 });
  button(ctx, list, 'restart', 520, 398, 240, 52, 'RESTART MATCH', { size: 18 });
}

function drawGoalBanner(ctx, state) {
  const t = TEAMS[state.banner.team];
  const pulse = 1 + Math.sin(state.banner.t * 6) * 0.03;
  ctx.save();
  ctx.translate(640, GOAL_CY - 40);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(4,6,18,0.55)';
  rr(ctx, -260, -78, 520, 156, 16);
  ctx.fill();
  ctx.strokeStyle = t.color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = t.color;
  ctx.font = `bold 76px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GOAL!', 0, -18);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `22px ${SERIF}`;
  ctx.fillText(`${t.name} score`, 0, 44);
  ctx.restore();
}

function drawFulltime(ctx, state, list) {
  ctx.fillStyle = 'rgba(4,6,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 330, 120, 620, 470);
  ctx.fillStyle = '#FFE9B0';
  ctx.font = `bold 46px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('FULL TIME', 640, 188);
  const a = state.score.amber, c = state.score.cyan;
  const winner = a > c ? 'Amber Strikers win!' : c > a ? 'Cyan Tide win!' : 'A hard-fought draw';
  ctx.fillStyle = a === c ? '#FFFFFF' : TEAMS[a > c ? 'amber' : 'cyan'].color;
  ctx.font = `bold 26px ${SERIF}`;
  ctx.fillText(winner, 640, 232);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 64px ${MONO}`;
  ctx.fillText(`${a} — ${c}`, 640, 306);
  ctx.font = `18px ${SERIF}`;
  ctx.fillStyle = TEAMS.amber.text;
  ctx.textAlign = 'right';
  ctx.fillText('Amber Strikers', 500, 306);
  ctx.fillStyle = TEAMS.cyan.text;
  ctx.textAlign = 'left';
  ctx.fillText('Cyan Tide', 780, 306);
  const poss = possessionPct(state);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `17px ${MONO}`;
  ctx.fillText(`Shots    ${state.shots.amber} — ${state.shots.cyan}`, 640, 372);
  ctx.fillText(`Possession    ${poss.amber}% — ${poss.cyan}%`, 640, 402);
  ctx.fillText(`Match length    ${MATCH_SECONDS}s — completed`, 640, 432);
  button(ctx, list, 'playAgain', 520, 468, 240, 56, 'PLAY AGAIN', { fill: '#FFB020', textColor: '#14100A', accent: '#FFE9B0', size: 20 });
}

export function drawHUD(ctx, state) {
  const list = [];
  if (state.mode === 'menu') {
    drawScoreboard(ctx, state, list);
    drawMenu(ctx, state, list);
  } else {
    drawScoreboard(ctx, state, list);
    if (state.mode === 'playing' || state.mode === 'goal') drawStamina(ctx, state);
    if (state.mode === 'goal') drawGoalBanner(ctx, state);
    if (state.mode === 'paused') drawPaused(ctx, list);
    if (state.mode === 'fulltime') drawFulltime(ctx, state, list);
  }
  return list;
}
