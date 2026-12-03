# Ojek Kilat — Balap Antar Paket

[![Make the best racing game](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![Rank](https://make.fun/badge/best-racing-game-20261202-2000/ahmadcrypto/best-racing-game-20261202-2000-entry/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![Reward](https://make.fun/badge/best-racing-game-20261202-2000/ahmadcrypto/best-racing-game-20261202-2000-entry/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)

An original top-down 2D racing game set in a small Indonesian city. You are a courier on a motorbike: race 3 laps around the city loop, pick up 5 parcels along the road, and deliver each one to its green drop zone. Cut across the grass and your bike slows down — stay on the asphalt, use boost on the straights, and beat your best time.

An entry for the make.fun bounty "Make the best racing game" ($100, top 50 share), which closes Friday 4 December 2026 at 03:00 WIB.

## How to play

Serve `game/` with any static server, then open `index.html` in a desktop browser:

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser.

- **↑ / W** — throttle. **↓ / S** — brake and reverse.
- **← → / A D** — steer. **Space** — boost (on asphalt only).
- **P** — pause. **Enter** — start, and race again after the finish.

## The rules, in ten seconds

Three laps around the loop, five parcels to deliver. A parcel floats over the road — ride through it to pick it up, then follow the arrow to the green delivery zone. The HUD shows your lap, parcels delivered, race time, and speed in km/h. The chequered line on the top straight is the start/finish. Cross it after lap 3 and the race ends: your total time, parcels delivered, and best time are on the finish screen. Off the road the bike tops out much slower, so the racing line matters more than raw speed.

## How it is built

Plain static files under `game/` — no library, no network request, no build step. The game is a 2D canvas game split into files with one job each:

- `game/src/config.js` — every tunable number (track, physics, HUD scale, colours).
- `game/src/random.js` — the seeded generator behind `?seed=N`.
- `game/src/track.js` — the city loop, buildings, trees, and parcel stops.
- `game/src/input.js` — keyboard controls.
- `game/src/world.js` — bike physics, lap counting, parcels, timer, best time.
- `game/src/render.js` — city, road, bike, HUD, and all five screens.
- `game/src/audio.js` — small synthesized sounds (WebAudio, no files).
- `game/src/shots.js` — staging for the screenshots (`?shot=title|race|delivery|finish`).
- `game/src/main.js` — boot and the fixed-step game loop.

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
