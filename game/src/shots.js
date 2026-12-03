// Ojek Kilat — staging for screenshots: `?shot=title|race|delivery|finish`
// puts the game in a fixed, readable state so a headless capture shows the
// real game, not a blank loading frame. Nothing here runs during normal play.
import { RACE } from './config.js';

export function applyShot(api, shot) {
  const { track, race } = api;
  const { world } = race;
  if (shot === 'title') {
    world.screen = 'title';
    return true;
  }
  if (shot === 'race') {
    // Mid-race: lap 2, two packages delivered, bike sweeping the bottom-right
    // corner at speed with the third pickup ahead.
    world.screen = 'race';
    world.time = 74.32;
    world.delivered = 2;
    track.packages[0].stage = 'done';
    track.packages[1].stage = 'done';
    track.packages[2].stage = 'deliver';
    const idx = Math.floor(track.count * 0.36);
    const p = track.pointAt(idx);
    const t = track.tangentAt(idx);
    world.bike.x = p.x;
    world.bike.y = p.y;
    world.bike.angle = Math.atan2(t.y, t.x);
    world.bike.speed = 250;
    world.prevIndex = idx;
    world.progress = track.count + idx;
    world.lap = 2;
    world.message = 'Paket 3 diambil! Antar ke zona hijau.';
    world.messageT = 99;
    return true;
  }
  if (shot === 'delivery') {
    // The bike is about to roll into the green delivery zone, parcel aboard.
    world.screen = 'race';
    world.time = 41.08;
    world.delivered = 1;
    track.packages[0].stage = 'done';
    track.packages[1].stage = 'deliver';
    const d = track.packages[1].deliver;
    const t = track.tangentAt(track.packages[1].deliverIndex - 12);
    world.bike.x = d.x - t.x * 90;
    world.bike.y = d.y - t.y * 90;
    world.bike.angle = Math.atan2(t.y, t.x);
    world.bike.speed = 190;
    world.prevIndex = track.packages[1].deliverIndex - 12;
    world.progress = track.packages[1].deliverIndex - 12;
    world.lap = 1;
    world.message = 'Paket 2 diambil! Antar ke zona hijau.';
    world.messageT = 99;
    return true;
  }
  if (shot === 'finish') {
    world.screen = 'finish';
    world.time = 152.47;
    world.best = 152.47;
    world.delivered = RACE.packages;
    for (const p of track.packages) p.stage = 'done';
    world.lap = RACE.laps;
    const idx = Math.floor(track.count * 0.02);
    const p = track.pointAt(idx);
    const t = track.tangentAt(idx);
    world.bike.x = p.x;
    world.bike.y = p.y;
    world.bike.angle = Math.atan2(t.y, t.x);
    world.bike.speed = 0;
    return true;
  }
  return false;
}
