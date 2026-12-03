// Ojek Kilat — the city loop: centreline samples, buildings, trees, package stops.
import { TRACK, RACE, COLORS } from './config.js';
import { mulberry32, pick } from './random.js';

// Walk a rounded rectangle clockwise, starting at the middle of the top edge
// (the start/finish straight), sampling a point every TRACK.sampleStep px.
function sampleLoop() {
  const { x0, y0, x1, y1, radius: r, sampleStep } = TRACK;
  const pts = [];
  const push = (x, y) => {
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) >= 1) pts.push({ x, y });
  };
  // Top edge: middle -> right corner.
  const midX = (x0 + x1) / 2;
  for (let x = midX; x <= x1 - r; x += sampleStep) push(x, y0);
  // Top-right corner arc.
  for (let a = -Math.PI / 2; a <= 0; a += sampleStep / r) {
    push(x1 - r + r * Math.cos(a), y0 + r + r * Math.sin(a));
  }
  // Right edge: top -> bottom.
  for (let y = y0 + r; y <= y1 - r; y += sampleStep) push(x1, y);
  // Bottom-right corner arc.
  for (let a = 0; a <= Math.PI / 2; a += sampleStep / r) {
    push(x1 - r + r * Math.cos(a), y1 - r + r * Math.sin(a));
  }
  // Bottom edge: right -> left.
  for (let x = x1 - r; x >= x0 + r; x -= sampleStep) push(x, y1);
  // Bottom-left corner arc.
  for (let a = Math.PI / 2; a <= Math.PI; a += sampleStep / r) {
    push(x0 + r + r * Math.cos(a), y1 - r + r * Math.sin(a));
  }
  // Left edge: bottom -> top.
  for (let y = y1 - r; y >= y0 + r; y -= sampleStep) push(x0, y);
  // Top-left corner arc.
  for (let a = Math.PI; a <= (Math.PI * 3) / 2; a += sampleStep / r) {
    push(x0 + r + r * Math.cos(a), y0 + r + r * Math.sin(a));
  }
  // Top edge: left corner -> middle (closes the loop at the start line).
  for (let x = x0 + r; x <= midX; x += sampleStep) push(x, y0);
  return pts;
}

// Hand-placed city blocks. Every rect was checked against the loop: none of them
// touches the asphalt (the road's inner edge stays 32 px from the centreline).
// Interior blocks sit inside the loop; corner blocks sit outside it.
const BUILDINGS = [
  // Interior: two shops up top, one depot down low, a park plaza in the middle.
  { x: 300, y: 168, w: 150, h: 66, label: 'WARUNG' },
  { x: 830, y: 168, w: 150, h: 66, label: 'TOKO' },
  { x: 560, y: 268, w: 160, h: 58, label: 'DEPOT' },
  // Outside corners.
  { x: 18, y: 18, w: 96, h: 58, label: 'KOST' },
  { x: 1166, y: 18, w: 96, h: 58, label: 'KANTOR' },
  { x: 18, y: 404, w: 96, h: 58, label: 'MASJID' },
  { x: 1166, y: 404, w: 96, h: 58, label: 'PASAR' },
  { x: 560, y: 8, w: 160, h: 44, label: 'STASIUN' },
];

export function buildTrack(seed) {
  const points = sampleLoop();
  const n = points.length;
  const rand = mulberry32(seed);

  const pointAt = (i) => points[((i % n) + n) % n];
  const tangentAt = (i) => {
    const a = pointAt(i);
    const b = pointAt(i + 1);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  };
  // Nearest centreline sample to (x, y); also how far off the asphalt the point is.
  const nearest = (x, y) => {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < n; i++) {
      const dx = points[i].x - x;
      const dy = points[i].y - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return { index: best, dist: Math.sqrt(bestD) };
  };

  // Package stops: pickups spread around the loop, each delivered a quarter
  // of a lap further along the same road.
  const fractions = [0.1, 0.28, 0.46, 0.64, 0.82];
  const packages = fractions.slice(0, RACE.packages).map((f, k) => {
    const pickup = Math.floor(f * n);
    const deliver = Math.floor(((f + 0.2) % 1) * n);
    return {
      id: k + 1,
      pickup: pointAt(pickup),
      deliver: pointAt(deliver),
      pickupIndex: pickup,
      deliverIndex: deliver,
      stage: 'pickup', // 'pickup' -> 'deliver' -> 'done'
      color: ['#ff7043', '#ab47bc', '#26a69a', '#ffa726', '#5c6bc0'][k % 5],
    };
  });

  // Trees: seeded, scattered on grass, kept off the road and off buildings.
  const trees = [];
  let guard = 0;
  while (trees.length < 46 && guard++ < 800) {
    const x = 20 + rand() * 1240;
    const y = 14 + rand() * 452;
    if (nearest(x, y).dist < TRACK.roadHalf + 26) continue;
    if (BUILDINGS.some((b) => x > b.x - 18 && x < b.x + b.w + 18 && y > b.y - 18 && y < b.y + b.h + 18)) continue;
    // Keep the park plaza (centre) clear for the fountain.
    if (x > 520 && x < 760 && y > 150 && y < 260) continue;
    trees.push({ x, y, r: 7 + rand() * 5, shade: pick(rand, [COLORS.tree, COLORS.treeLight]) });
  }

  return {
    points,
    count: n,
    pointAt,
    tangentAt,
    nearest,
    packages,
    trees,
    buildings: BUILDINGS.map((b, i) => ({ ...b, roof: COLORS.buildingRoof[i % COLORS.buildingRoof.length] })),
    start: points[0],
    startAngle: Math.atan2(tangentAt(0).y, tangentAt(0).x),
  };
}
