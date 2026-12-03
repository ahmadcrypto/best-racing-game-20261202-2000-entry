// Ojek Kilat — all tunable numbers in one place.
export const W = 1280;
export const H = 480;

// The city loop: a rounded-rectangle circuit the whole screen can show at once.
export const TRACK = {
  x0: 150,
  y0: 70,
  x1: 1130,
  y1: 410,
  radius: 95,
  roadHalf: 32, // half the asphalt width
  sampleStep: 6, // px between centreline samples
};

export const RACE = {
  laps: 3,
  packages: 5,
  pickupRadius: 30,
  deliverRadius: 34,
};

export const BIKE = {
  radius: 13,
  accel: 300, // px/s^2 on the road
  brake: 460,
  reverseAccel: 160,
  maxSpeed: 345, // px/s on the road (~124 km/h on the HUD scale)
  offRoadMax: 130,
  offRoadAccel: 150,
  drag: 0.55, // 1/s, road
  offRoadDrag: 1.6,
  turnRate: 2.7, // rad/s at full speed
  startSpeed: 0,
};

// HUD speed scale: 345 px/s reads as 124 km/h.
export const KMH_PER_PXS = 124 / 345;

export const COLORS = {
  grass: '#69a84f',
  grassDark: '#5d9847',
  park: '#7cbf5e',
  road: '#3f444e',
  roadEdge: '#e8e4d8',
  centreDash: '#f5d76e',
  sidewalk: '#b9b3a4',
  buildingRoof: ['#c96f4a', '#4a7ec9', '#8e6fc9', '#c9a44a', '#4ac9a2'],
  buildingWall: '#e8ddc9',
  tree: '#2f7d32',
  treeLight: '#43a047',
  water: '#5aa9e6',
  plaza: '#d8cfc0',
  bike: '#e53935',
  rider: '#1e88e5',
  box: '#ffb300',
  package: '#ff7043',
  deliver: '#00c853',
};
