// Neon Night Derby — static configuration: dimensions, colours, teams, rules.
// Single source of truth for pitch geometry so world/render/hud/shots agree.
export const W = 1280;
export const H = 720;
export const MATCH_SECONDS = 120;

export const PITCH = { x: 80, y: 104, w: 1120, h: 560 };
export const GOAL = { half: 70, depth: 26 };
export const GOAL_CY = PITCH.y + PITCH.h / 2; // 384

export const TEAMS = {
  amber: { name: 'Amber Strikers', short: 'AMB', color: '#FFB020', dark: '#8A5A00', gk: '#FF5A1F', text: '#FFC95E' },
  cyan: { name: 'Cyan Tide', short: 'CYN', color: '#19D3FF', dark: '#0A6E8C', gk: '#9B5CFF', text: '#7FE7FF' },
};

export const BALL_R = 9;
export const PLAYER_R = 16;
export const SPEEDS = { walk: 235, sprint: 345, ai: 218, gk: 265, dive: 430 };

// Floodlight tower positions (corners, outside the pitch).
export const TOWERS = [
  { x: 34, y: 56 }, { x: 1246, y: 56 },
  { x: 34, y: 664 }, { x: 1246, y: 664 },
];

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
