// Ojek Kilat — boot and the fixed-step loop. No libraries, no network.
import { W, H } from './config.js';
import { buildTrack } from './track.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

const track = buildTrack(seed);
const race = createWorld(track);
const input = createInput();
const { world } = race;

let time = 0;
let last = performance.now();
let staged = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;

  // Keyboard actions that switch screens (checked once per frame).
  if (input.pressed('Enter')) {
    input.consume('Enter');
    if (world.screen === 'title' || world.screen === 'finish') race.startRace();
    else if (world.screen === 'paused') race.startRace();
  }
  if (input.pressed('p') || input.pressed('P')) {
    input.consume('p');
    input.consume('P');
    if (world.screen === 'race') world.screen = 'paused';
    else if (world.screen === 'paused') world.screen = 'race';
  }

  if (!staged && shot) {
    staged = applyShot({ track, race }, shot);
    if (staged) {
      // A staged shot is a still: draw it once and stop the loop.
      render(ctx, track, world, race.kmh(), time);
      return;
    }
  }

  race.update(dt, input);
  render(ctx, track, world, race.kmh(), time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
