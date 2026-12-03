// Ojek Kilat — the race itself: bike physics, laps, packages, timer.
import { W, H, TRACK, RACE, BIKE, KMH_PER_PXS } from './config.js';
import { sfx } from './audio.js';

export function createWorld(track) {
  const start = track.start;
  const startAngle = track.startAngle;
  const freshBike = () => ({ x: start.x, y: start.y - 0, angle: startAngle, speed: 0 });

  const world = {
    screen: 'title', // 'title' | 'countdown' | 'race' | 'paused' | 'finish'
    bike: freshBike(),
    progress: 0, // centreline samples travelled, forward only
    prevIndex: 0,
    lap: 1,
    time: 0,
    countdown: 0,
    countStep: 3,
    delivered: 0,
    best: null,
    message: '',
    messageT: 0,
    offRoad: false,
  };
  try {
    const saved = Number(window.localStorage.getItem('ojek-kilat-best'));
    if (Number.isFinite(saved) && saved > 0) world.best = saved;
  } catch {
    world.best = null;
  }

  const currentPackage = () => track.packages.find((p) => p.stage !== 'done') ?? null;

  function reset() {
    world.bike = freshBike();
    world.progress = 0;
    world.prevIndex = 0;
    world.lap = 1;
    world.time = 0;
    world.delivered = 0;
    world.message = '';
    world.messageT = 0;
    for (const p of track.packages) p.stage = 'pickup';
  }

  function startRace() {
    reset();
    world.screen = 'countdown';
    world.countdown = 3.999;
    world.countStep = 4;
    sfx.count();
  }

  function finishRace() {
    world.screen = 'finish';
    sfx.finish();
    if (world.best === null || world.time < world.best) {
      world.best = world.time;
      try {
        window.localStorage.setItem('ojek-kilat-best', String(world.time));
      } catch {
        /* best time stays in memory only */
      }
    }
  }

  // Circle-vs-rectangle push-out so the bike cannot ride through a building.
  function collideBuildings(bike) {
    for (const b of track.buildings) {
      const cx = Math.max(b.x, Math.min(bike.x, b.x + b.w));
      const cy = Math.max(b.y, Math.min(bike.y, b.y + b.h));
      const dx = bike.x - cx;
      const dy = bike.y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 < BIKE.radius * BIKE.radius) {
        const d = Math.sqrt(d2) || 1;
        const push = BIKE.radius - d;
        bike.x += (dx / d) * push;
        bike.y += (dy / d) * push;
        bike.speed *= 0.55;
      }
    }
  }

  function stepRace(dt, input) {
    const bike = world.bike;
    const near = track.nearest(bike.x, bike.y);
    world.offRoad = near.dist > TRACK.roadHalf;

    // Lap progress: forward travel along the centreline, wrap-aware.
    let delta = near.index - world.prevIndex;
    if (delta > track.count / 2) delta -= track.count;
    if (delta < -track.count / 2) delta += track.count;
    if (delta > 0) world.progress += delta;
    world.prevIndex = near.index;
    world.lap = Math.min(RACE.laps, Math.floor(world.progress / track.count) + 1);

    // Physics: throttle, brake/reverse, steering that bites harder at speed.
    const maxSpeed = world.offRoad ? BIKE.offRoadMax : BIKE.maxSpeed;
    const accel = world.offRoad ? BIKE.offRoadAccel : BIKE.accel;
    const boost = input.boost && !world.offRoad ? 1.35 : 1;
    if (input.throttle) bike.speed += accel * boost * dt;
    if (input.brake) {
      bike.speed -= (bike.speed > 5 ? BIKE.brake : BIKE.reverseAccel) * dt;
    }
    bike.speed -= bike.speed * (world.offRoad ? BIKE.offRoadDrag : BIKE.drag) * dt;
    if (bike.speed > maxSpeed * boost) bike.speed = maxSpeed * boost;
    if (bike.speed < -90) bike.speed = -90;
    const grip = Math.min(1, Math.abs(bike.speed) / 140);
    bike.angle += input.steer * BIKE.turnRate * grip * dt * (bike.speed < 0 ? -1 : 1);
    bike.x += Math.cos(bike.angle) * bike.speed * dt;
    bike.y += Math.sin(bike.angle) * bike.speed * dt;
    bike.x = Math.max(12, Math.min(W - 12, bike.x));
    bike.y = Math.max(12, Math.min(H - 12, bike.y));
    collideBuildings(bike);

    // Packages: ride over the pickup, then ride to the matching delivery zone.
    const pkg = currentPackage();
    if (pkg) {
      const target = pkg.stage === 'pickup' ? pkg.pickup : pkg.deliver;
      const radius = pkg.stage === 'pickup' ? RACE.pickupRadius : RACE.deliverRadius;
      if (Math.hypot(bike.x - target.x, bike.y - target.y) < radius) {
        if (pkg.stage === 'pickup') {
          pkg.stage = 'deliver';
          world.message = `Paket ${pkg.id} diambil! Antar ke zona hijau.`;
          world.messageT = 2.2;
          sfx.pickup();
        } else {
          pkg.stage = 'done';
          world.delivered++;
          world.message = `Paket ${pkg.id} terkirim! (${world.delivered}/${RACE.packages})`;
          world.messageT = 2.2;
          sfx.deliver();
        }
      }
    }
    if (world.messageT > 0) world.messageT -= dt;

    world.time += dt;
    if (world.progress >= RACE.laps * track.count) finishRace();
  }

  function update(dt, input) {
    if (world.screen === 'countdown') {
      world.countdown -= dt;
      const step = Math.ceil(world.countdown);
      if (step !== world.countStep && step >= 1) {
        world.countStep = step;
        sfx.count();
      }
      if (world.countdown <= 0) {
        world.screen = 'race';
        sfx.go();
      }
      return;
    }
    if (world.screen === 'race') stepRace(dt, input);
  }

  return {
    world,
    reset,
    startRace,
    finishRace,
    currentPackage,
    update,
    kmh: () => Math.max(0, Math.round(Math.abs(world.bike.speed) * KMH_PER_PXS)),
  };
}
