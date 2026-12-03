// Ojek Kilat — everything on screen: the city, the loop, the bike, HUD, screens.
import { W, H, TRACK, RACE, BIKE, COLORS } from './config.js';

export function formatTime(t) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const cs = Math.floor((t * 100) % 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawRoad(ctx, track, time) {
  const pts = track.points;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  };
  // Curb, then asphalt.
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  path();
  ctx.strokeStyle = COLORS.roadEdge;
  ctx.lineWidth = TRACK.roadHalf * 2 + 10;
  ctx.stroke();
  path();
  ctx.strokeStyle = COLORS.road;
  ctx.lineWidth = TRACK.roadHalf * 2;
  ctx.stroke();
  // Dashed centre line, marching slowly so the road feels alive.
  ctx.strokeStyle = COLORS.centreDash;
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 18]);
  ctx.lineDashOffset = -time * 12;
  path();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
}

function drawStartLine(ctx, track) {
  const s = track.start;
  const t = track.tangentAt(0);
  const nx = -t.y;
  const ny = t.x;
  const half = TRACK.roadHalf;
  const cell = 8;
  for (let a = -half; a < half; a += cell) {
    for (let b = -6; b < 6; b += cell) {
      const across = a + cell / 2;
      const along = b + cell / 2;
      const col = (Math.floor(a / cell) + Math.floor(b / cell)) % 2 === 0;
      ctx.fillStyle = col ? '#ffffff' : '#111111';
      ctx.fillRect(s.x + nx * across + t.x * along - 3, s.y + ny * across + t.y * along - 3, 7, 7);
    }
  }
}

function drawBuildings(ctx, track) {
  for (const b of track.buildings) {
    // Sidewalk slab, then walls, then roof with a label.
    ctx.fillStyle = COLORS.sidewalk;
    roundRect(ctx, b.x - 6, b.y - 6, b.w + 12, b.h + 12, 6);
    ctx.fill();
    ctx.fillStyle = COLORS.buildingWall;
    roundRect(ctx, b.x, b.y, b.w, b.h, 4);
    ctx.fill();
    ctx.fillStyle = b.roof;
    roundRect(ctx, b.x, b.y, b.w, 14, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let wx = b.x + 12; wx < b.x + b.w - 10; wx += 26) {
      ctx.fillRect(wx, b.y + 24, 14, 12);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h - 12);
  }
}

function drawPark(ctx, time) {
  // Central plaza: fountain + benches, inside the loop.
  ctx.fillStyle = COLORS.plaza;
  roundRect(ctx, 520, 150, 240, 110, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.park;
  roundRect(ctx, 532, 162, 216, 86, 10);
  ctx.fill();
  const cx = 640;
  const cy = 205;
  ctx.fillStyle = COLORS.water;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 20 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(556, 168, 34, 8);
  ctx.fillRect(690, 168, 34, 8);
  ctx.fillRect(556, 234, 34, 8);
  ctx.fillRect(690, 234, 34, 8);
}

function drawMarkers(ctx, track, world, time) {
  const pkg = track.packages.find((p) => p.stage !== 'done');
  if (!pkg || world.screen === 'finish') return;
  const bounce = Math.sin(time * 5) * 5;
  if (pkg.stage === 'pickup') {
    // A floating parcel with a ring: the next pickup.
    const { x, y } = pkg.pickup;
    ctx.strokeStyle = pkg.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 20 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = pkg.color;
    ctx.fillRect(x - 9, y - 9 + bounce, 18, 18);
    ctx.strokeStyle = '#7b3f00';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 9, y - 9 + bounce, 18, 18);
    ctx.beginPath();
    ctx.moveTo(x - 9, y + bounce);
    ctx.lineTo(x + 9, y + bounce);
    ctx.moveTo(x, y - 9 + bounce);
    ctx.lineTo(x, y + 9 + bounce);
    ctx.stroke();
  } else {
    // Delivery zone: a pulsing green ring on the road.
    const { x, y } = pkg.deliver;
    ctx.strokeStyle = COLORS.deliver;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, 24 + Math.sin(time * 4) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,200,83,0.25)';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.deliver;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ANTAR', x, y - 34 + bounce * 0.4);
  }
  // Arrow above the bike pointing at the active target.
  const target = pkg.stage === 'pickup' ? pkg.pickup : pkg.deliver;
  const bike = world.bike;
  const ang = Math.atan2(target.y - bike.y, target.x - bike.x);
  const ax = bike.x + Math.cos(ang) * 34;
  const ay = bike.y + Math.sin(ang) * 34;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(ang);
  ctx.fillStyle = pkg.stage === 'pickup' ? pkg.color : COLORS.deliver;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-6, -7);
  ctx.lineTo(-6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBike(ctx, bike, offRoad) {
  ctx.save();
  ctx.translate(bike.x, bike.y);
  ctx.rotate(bike.angle);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  if (offRoad) {
    // Dust puffs when cutting across the grass.
    ctx.fillStyle = 'rgba(190,170,120,0.5)';
    ctx.beginPath();
    ctx.arc(-14, 6, 4, 0, Math.PI * 2);
    ctx.arc(-18, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wheels, body, rider, delivery box.
  ctx.fillStyle = '#222222';
  ctx.fillRect(-15, -9, 7, 18);
  ctx.fillRect(9, -9, 7, 18);
  ctx.fillStyle = COLORS.bike;
  roundRect(ctx, -12, -7, 24, 14, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.rider;
  ctx.beginPath();
  ctx.arc(2, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(4, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.box;
  ctx.fillRect(-19, -8, 7, 16);
  ctx.strokeStyle = '#7b5b00';
  ctx.lineWidth = 1;
  ctx.strokeRect(-19, -8, 7, 16);
  ctx.restore();
}

function drawHud(ctx, world, kmh, delivered) {
  ctx.fillStyle = 'rgba(20,24,32,0.88)';
  roundRect(ctx, 10, 10, 560, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`LAP ${Math.min(world.lap, RACE.laps)}/${RACE.laps}`, 26, 32);
  ctx.fillText(`PAKET ${delivered}/${RACE.packages}`, 150, 32);
  ctx.fillText(`WAKTU ${formatTime(world.time)}`, 300, 32);
  ctx.fillStyle = '#ffd54f';
  ctx.fillText(`${kmh} km/j`, 452, 32);

  if (world.messageT > 0) {
    ctx.fillStyle = 'rgba(20,24,32,0.88)';
    const w = ctx.measureText(world.message).width + 32;
    roundRect(ctx, (W - w) / 2, 62, w, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#aeea00';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, W / 2, 78);
  }
  if (world.offRoad && world.screen === 'race') {
    ctx.fillStyle = '#ffca28';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RUMPUT! Balik ke aspal — motormu melambat.', W / 2, 112);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(16,20,28,0.92)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
}

function drawTitle(ctx, world) {
  panel(ctx, 340, 62, 600, 356);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText('OJEK KILAT', W / 2, 122);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('Balap antar paket keliling kota — 3 lap, 5 paket, 1 motor.', W / 2, 160);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#cfd8dc';
  const lines = [
    '↑ / W — gas      ↓ / S — rem & mundur',
    '← → / A D — belok      SPASI — boost (di aspal)',
    'P — jeda      ENTER — mulai / ulangi',
    '',
    'Ambil paket di jalan, antar ke zona hijau.',
    'Rumput bikin motor melambat — tetap di aspal!',
    'Garis finish kotak-kotak di lurus atas. Balap selesai',
    'setelah 3 lap — makin cepat, makin bagus waktumu.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 192 + i * 20));
  if (world.best !== null) {
    ctx.fillStyle = '#aeea00';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`Waktu terbaikmu: ${formatTime(world.best)}`, W / 2, 372);
  }
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Tekan ENTER untuk mulai', W / 2, 398);
}

function drawCountdown(ctx, world) {
  const n = Math.ceil(world.countdown);
  ctx.fillStyle = 'rgba(16,20,28,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 120px system-ui, sans-serif';
  ctx.fillText(n > 0 ? String(n) : 'GO!', W / 2, H / 2 + 10);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Siap-siap... gas!', W / 2, H / 2 + 70);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(16,20,28,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('JEDA', W / 2, H / 2 - 8);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Tekan P untuk lanjut, ENTER untuk mulai dari awal', W / 2, H / 2 + 32);
}

function drawFinish(ctx, world) {
  panel(ctx, 390, 92, 500, 296);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#aeea00';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('PENGIRIMAN SELESAI!', W / 2, 152);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`Waktu total: ${formatTime(world.time)}`, W / 2, 200);
  ctx.fillText(`Paket terkirim: ${world.delivered}/${RACE.packages}`, W / 2, 232);
  ctx.fillText(`Lap: ${RACE.laps}/${RACE.laps}  •  Waktu terbaik: ${formatTime(world.best ?? world.time)}`, W / 2, 264);
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Tekan ENTER untuk balap lagi', W / 2, 316);
  ctx.fillStyle = '#cfd8dc';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(world.delivered === RACE.packages ? 'Semua paket sampai tepat waktu. Mantap!' : 'Ada paket yang belum terantar — coba lagi!', W / 2, 352);
}

export function render(ctx, track, world, kmh, time) {
  // Grass + subtle mowing stripes.
  ctx.fillStyle = COLORS.grass;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = COLORS.grassDark;
  for (let x = 0; x < W; x += 80) ctx.fillRect(x, 0, 40, H);

  drawPark(ctx, time);
  drawBuildings(ctx, track);
  for (const t of track.trees) {
    ctx.fillStyle = t.shade;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(t.x - 2, t.y - 2, t.r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawRoad(ctx, track, time);
  drawStartLine(ctx, track);
  drawMarkers(ctx, track, world, time);
  drawBike(ctx, world.bike, world.offRoad);

  if (world.screen !== 'title') drawHud(ctx, world, kmh, world.delivered);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'countdown') drawCountdown(ctx, world);
  if (world.screen === 'paused') drawPaused(ctx);
  if (world.screen === 'finish') drawFinish(ctx, world);
}
