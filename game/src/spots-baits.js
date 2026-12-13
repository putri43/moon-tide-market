// 8 fishing spots, 14 baits, 6 weathers, 4 day phases.
// The moon drags the silver current across the water; where it sits
// depends on the tide clock, so spots and hours both matter.

export const SPOTS = [
  { name: 'Village Dock', sky: ['#101a3d', '#2b3a6e'], water: ['#16294f', '#0a1730'], accent: '#f2b04e', currentSpeed: 0.8, unlock: 0, blurb: 'Lanterns, dace, easy coins' },
  { name: 'River Mouth', sky: ['#0d2038', '#274b63'], water: ['#123a4a', '#081e2c'], accent: '#7fd4c1', currentSpeed: 1.3, unlock: 0, blurb: 'The tide argues with the river' },
  { name: 'Moon Lake', sky: ['#171238', '#3a2a6e'], water: ['#1d2350', '#0b0f2e'], accent: '#c9a7ff', currentSpeed: 0.6, unlock: 120, blurb: 'Koi rise under a doubled moon' },
  { name: 'Mist Marsh', sky: ['#14231f', '#33544a'], water: ['#17352c', '#0a2018'], accent: '#a8e6b0', currentSpeed: 0.5, unlock: 200, blurb: 'Catfish hunt by whisker here' },
  { name: 'Coral Reef', sky: ['#0a2a44', '#1d5a7a'], water: ['#0f4a66', '#072a40'], accent: '#ff9d76', currentSpeed: 1.1, unlock: 350, blurb: 'Snappers over lit coral' },
  { name: 'Mountain River', sky: ['#101c33', '#33507a'], water: ['#16324f', '#0a1c30'], accent: '#9fd8ff', currentSpeed: 1.6, unlock: 500, blurb: 'Trout leap the cold steps' },
  { name: 'Old Harbour', sky: ['#1c1830', '#4a3a5e'], water: ['#241f42', '#100d26'], accent: '#ffb37f', currentSpeed: 0.9, unlock: 700, blurb: 'Cod among sunken cranes' },
  { name: 'The Deep Hollow', sky: ['#05081c', '#141c44'], water: ['#0a1233', '#04061a'], accent: '#7fe7ff', currentSpeed: 0.7, unlock: 1000, blurb: 'Lanternfish. And older things' },
];

export const BAITS = [
  { name: 'Earthworm', price: 2, bite: 1.0, group: 'bottom' },
  { name: 'Cricket', price: 3, bite: 1.15, group: 'surface' },
  { name: 'Moon Moth', price: 8, bite: 1.5, group: 'surface' },
  { name: 'Shrimp', price: 6, bite: 1.4, group: 'salt' },
  { name: 'Bread Crumb', price: 1, bite: 0.9, group: 'surface' },
  { name: 'Cheese Cube', price: 4, bite: 1.2, group: 'bottom' },
  { name: 'Silver Fly', price: 9, bite: 1.55, group: 'surface' },
  { name: 'Nightcrawler', price: 7, bite: 1.45, group: 'bottom' },
  { name: 'Squid Strip', price: 10, bite: 1.5, group: 'salt' },
  { name: 'Sardine Chunk', price: 8, bite: 1.4, group: 'predator' },
  { name: 'Glow Grub', price: 14, bite: 1.7, group: 'deep' },
  { name: 'Dawn Pearl', price: 25, bite: 2.0, group: 'legend' },
  { name: 'Honey Larva', price: 5, bite: 1.3, group: 'surface' },
  { name: 'Crab Paste', price: 11, bite: 1.6, group: 'salt' },
];

export const WEATHERS = [
  { name: 'Clear', bite: 1.0, price: 1.0, drift: 1.0, note: 'Moon doubles on the water' },
  { name: 'Mist', bite: 1.25, price: 1.1, drift: 0.7, note: 'Rare fish lose their fear' },
  { name: 'Rain', bite: 1.35, price: 0.95, drift: 1.1, note: 'Surface fish feed hard' },
  { name: 'Storm', bite: 0.8, price: 1.3, drift: 1.8, note: 'Leapers ride the swell' },
  { name: 'Drizzle', bite: 1.15, price: 1.0, drift: 0.9, note: 'A soft silver rain' },
  { name: 'Red Sky', bite: 1.1, price: 1.2, drift: 0.8, note: 'Dawn comes hungry' },
];

export const DAY_PHASES = [
  { name: 'Dusk', from: 18, to: 21, market: 1.5 },
  { name: 'Midnight', from: 21, to: 2, market: 2.0 },
  { name: 'Before Dawn', from: 2, to: 5, market: 1.8 },
  { name: 'Dawn Market', from: 5, to: 8, market: 0.8 },
];

export function phaseAtHour(hour) {
  for (const p of DAY_PHASES) {
    if (p.from < p.to ? (hour >= p.from && hour < p.to) : (hour >= p.from || hour < p.to)) return p;
  }
  return DAY_PHASES[3];
}

// Market multiplier falls as dawn approaches: x2.0 at midnight, x0.8 after 05:00.
export function marketMultiplier(hourFloat) {
  const h = ((hourFloat % 24) + 24) % 24;
  if (h >= 21 || h < 2) return 2.0;
  if (h < 5) return 2.0 - (h - 2) * 0.14;
  if (h < 8) return 0.8;
  return 1.2;
}

export function tideLabel(hourFloat) {
  const h = ((hourFloat % 24) + 24) % 24;
  if (h >= 22 || h < 2) return 'HIGH TIDE';
  if (h < 5) return 'TIDE FALLING';
  if (h < 8) return 'LOW TIDE';
  return 'TIDE RISING';
}

export function tideIsFull(hourFloat) {
  const h = ((hourFloat % 24) + 24) % 24;
  return h >= 22.5 || h < 1.5;
}

// The silver current lane: a diagonal band whose centre slides with the
// tide clock. Returns centre x at a given y on the 1536x960 stage.
export function silverCurrentCentreX(y, hourFloat, spot, t) {
  const h = ((hourFloat % 24) + 24) % 24;
  const nightProgress = Math.min(1, Math.max(0, (((h - 18) + 24) % 24) / 14));
  const slide = -300 + nightProgress * 620;
  const sway = Math.sin(t * 0.35 + y * 0.004) * 26 * spot.currentSpeed;
  return 640 + slide + sway - (y - 620) * 0.55;
}

export const CURRENT_HALF_WIDTH = 150;

export function inSilverCurrent(x, y, hourFloat, spot, t) {
  return Math.abs(x - silverCurrentCentreX(y, hourFloat, spot, t)) < CURRENT_HALF_WIDTH;
}
