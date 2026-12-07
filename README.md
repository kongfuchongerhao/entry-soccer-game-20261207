# Neon Night Derby

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/kongfuchongerhao/entry-soccer-game-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/kongfuchongerhao/entry-soccer-game-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Neon Night Derby — 5-a-side floodlit football under the night sky. Amber
Strikers take on Cyan Tide on a floodlit pitch ringed by stands full of
lights: you control the ringed Amber forward (control passes to the Amber
player nearest the ball on every switch), dribble, pass and shoot while your
teammates run into space, opponents press and tackle, and both keepers dive
at fast shots on goal. The match runs 120 seconds; goals freeze the clock
for a 2.5-second celebration banner, then play restarts from the centre spot.
The full-time panel reports the score, shots and possession, and offers a
rematch.

## How to play

- **WASD / arrow keys** — move the ringed forward. **Shift** — sprint
  (drains the stamina bar, it refills when you ease off).
- **Space / left-click** — shoot at the goal / toward the cursor.
- **X / right-click** — pass toward the cursor; the best-aligned teammate
  is picked and the pass line is drawn.
- **P / Esc** — pause. **R** — restart the match. **Enter** — start / play
  again from the menu and full-time screens.
- First touch wins a loose ball. Tackles are automatic when you press the
  carrier. Keepers dive at fast shots on goal. The touchlines bounce the
  ball softly back in, so play never dies in a corner.

## Run it

Serve `game/` with any static server and open `game/index.html` in a desktop
browser — no network requests, no build step, no sound:

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

## Files

- `game/index.html` — the page, a 1280×720 canvas.
- `game/src/config.js` — pitch geometry, teams, colours, speeds.
- `game/src/random.js` — seeded RNG for deterministic scenes.
- `game/src/world.js` — players, ball physics, AI, goals, match clock.
- `game/src/input.js` — keyboard + mouse, HUD-button routing.
- `game/src/render.js` — night stadium, floodlit pitch, layered lighting.
- `game/src/hud.js` — scoreboard, stamina, menus, banners, full-time panel.
- `game/src/shots.js` — deterministic screenshot scenes
  (`?shot=cover|play|climax|end&seed=1`).
- `game/src/main.js` — game loop, buttons, keyboard shortcuts, test hooks.
- `screenshots/` — the four real rendered frames (cover, play, climax, end).
