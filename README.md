# Kamar 13 — Escape Room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/RifkiyGaming/kamar-13-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/RifkiyGaming/kamar-13-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Entered in the make.fun bounty [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

A complete, original escape room game that plays offline in a desktop
browser from static files. No network, no build step, no external
assets: the room is drawn in CSS, every sound is synthesized, and every
name was made for this game.

You wake locked in **Kamar 13**, a room in an old Indonesian house.
Three locks stand between you and morning — and every clue is hidden
in plain sight.

## How to play

Open `game/index.html` in Chrome (or serve the folder: `node serve.ts`),
then click **BANGUN & CARI JALAN KELUAR**.

- Click objects in the room — bed, desk drawer, wardrobe, calendar,
  portrait, safe, door — to examine them and collect items into your
  **TAS** (inventory).
- Click an item, then click its target: a key for a padlock, a
  screwdriver for something broken.
- The small safe wants a 6-digit keypad code. A torn calendar on the
  wall circles a date…
- Three locks: the wardrobe padlock, the safe keypad, and the door
  itself. The HUD tracks them, plus your escape timer.
- Keys: 1–5 select item · H hint · M mute · R restart · Esc close.
  Hints are counted — escape with none for the best rank.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/`:
  puzzle chain, room controller, synthesized audio)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun kit file, copied unchanged
- `screenshots/` — title, the room mid-escape, the safe keypad, and
  the escape screen (real renders, 1280×720)
- `serve.ts` — tiny local server for play-testing
