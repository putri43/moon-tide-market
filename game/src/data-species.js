// 36 species: rarity, home spot, favourite bait, weight range (kg),
// base price (coins), fight pattern, procedural body colour and shape.
// Four legendaries rise only in the silver current at full tide.
function species(name, rarity, spot, bait, minKg, maxKg, price, fight, hue, shape) {
  return { name, rarity, spot, bait, minKg, maxKg, price, fight, hue, shape };
}

export const SPECIES = [
  species('Silver Dace', 'common', 0, 'Moon Moth', 0.2, 0.9, 6, 'dart', 210, 'slim'),
  species('Lantern Minnow', 'common', 0, 'Bread Crumb', 0.1, 0.5, 4, 'dart', 45, 'slim'),
  species('Dock Perch', 'common', 0, 'Earthworm', 0.3, 1.4, 9, 'steady', 120, 'deep'),
  species('Tidewater Roach', 'common', 1, 'Earthworm', 0.2, 1.1, 7, 'steady', 190, 'slim'),
  species('Brine Sprat', 'common', 1, 'Shrimp', 0.1, 0.6, 5, 'dart', 200, 'slim'),
  species('Estuary Mullet', 'common', 1, 'Bread Crumb', 0.5, 2.2, 12, 'run', 160, 'deep'),
  species('Moonlake Carp', 'common', 2, 'Cheese Cube', 0.8, 4.5, 18, 'steady', 35, 'deep'),
  species('Pale Tench', 'common', 2, 'Earthworm', 0.4, 2.0, 11, 'steady', 90, 'deep'),
  species('Reed Bream', 'common', 3, 'Cricket', 0.4, 1.8, 10, 'steady', 80, 'deep'),
  species('Mist Catfish', 'uncommon', 3, 'Nightcrawler', 1.0, 6.0, 30, 'run', 260, 'long'),
  species('Fog Eel', 'uncommon', 3, 'Shrimp', 0.5, 2.8, 26, 'dart', 150, 'long'),
  species('Reef Snapper', 'common', 4, 'Shrimp', 0.6, 3.2, 22, 'run', 8, 'deep'),
  species('Coral Grouper', 'uncommon', 4, 'Squid Strip', 1.2, 7.5, 44, 'steady', 20, 'deep'),
  species('Glass Herring', 'common', 4, 'Silver Fly', 0.1, 0.7, 8, 'dart', 195, 'slim'),
  species('Mountain Trout', 'uncommon', 5, 'Silver Fly', 0.4, 2.6, 34, 'leap', 170, 'slim'),
  species('Coldstream Grayling', 'common', 5, 'Cricket', 0.2, 1.2, 16, 'leap', 280, 'slim'),
  species('Harbour Cod', 'common', 6, 'Squid Strip', 0.8, 5.0, 24, 'steady', 100, 'long'),
  species('Rusty Dogfish', 'uncommon', 6, 'Sardine Chunk', 1.0, 5.5, 32, 'run', 25, 'long'),
  species('Deepwater Ling', 'uncommon', 7, 'Sardine Chunk', 1.5, 9.0, 52, 'steady', 240, 'long'),
  species('Abyss Lanternfish', 'rare', 7, 'Glow Grub', 0.3, 1.6, 70, 'dart', 190, 'slim'),
  species('Moon Koi', 'rare', 2, 'Moon Moth', 2.0, 9.5, 120, 'leap', 320, 'deep'),
  species('Starlit Sturgeon', 'rare', 1, 'Nightcrawler', 3.0, 14.0, 150, 'run', 230, 'long'),
  species('Ember Pike', 'rare', 3, 'Sardine Chunk', 2.0, 10.0, 110, 'leap', 15, 'long'),
  species('Aurora Salmon', 'rare', 5, 'Silver Fly', 2.5, 11.0, 140, 'leap', 140, 'slim'),
  species('Velvet Ray', 'rare', 4, 'Squid Strip', 3.0, 16.0, 160, 'steady', 275, 'flat'),
  species('Gilded Barbel', 'uncommon', 5, 'Cheese Cube', 0.8, 4.0, 40, 'run', 42, 'long'),
  species('Pearl Goby', 'uncommon', 0, 'Glow Grub', 0.1, 0.8, 28, 'dart', 300, 'slim'),
  species('Ink Squid', 'uncommon', 6, 'Shrimp', 0.4, 2.4, 36, 'dart', 265, 'flat'),
  species('Copper Bream', 'common', 6, 'Bread Crumb', 0.4, 1.9, 13, 'steady', 28, 'deep'),
  species('Silt Loach', 'common', 7, 'Earthworm', 0.1, 0.6, 9, 'dart', 60, 'long'),
  species('Tide Runner', 'uncommon', 1, 'Silver Fly', 0.9, 4.8, 48, 'run', 185, 'slim'),
  species('Willow Chub', 'common', 2, 'Cricket', 0.3, 1.7, 12, 'steady', 110, 'slim'),
  species('The Moonwhale', 'legendary', 7, 'Glow Grub', 18.0, 42.0, 900, 'leap', 225, 'deep'),
  species('Queen of Tides', 'legendary', 4, 'Moon Moth', 12.0, 30.0, 750, 'run', 330, 'deep'),
  species('Old Man Current', 'legendary', 1, 'Nightcrawler', 15.0, 38.0, 820, 'steady', 200, 'long'),
  species('Dawn Leviathan', 'legendary', 2, 'Dawn Pearl', 20.0, 48.0, 1000, 'leap', 18, 'deep'),
];

export const RARITY_WEIGHT = { common: 100, uncommon: 38, rare: 11, legendary: 1.6 };

export function speciesAtSpot(spotIndex) {
  return SPECIES.filter((s) => s.spot === spotIndex);
}

export function rollSpecies(spotIndex, baitName, inCurrent, tideFull, weather, rand) {
  const pool = [];
  for (const s of SPECIES) {
    let w = RARITY_WEIGHT[s.rarity];
    if (s.spot === spotIndex) w *= 6; else w *= 0.25;
    if (s.bait === baitName) w *= 3.2;
    if (inCurrent) w *= s.rarity === 'common' ? 1.4 : 2.6;
    if (s.rarity === 'legendary' && !(inCurrent && tideFull)) continue;
    if (weather === 'Mist' && s.rarity === 'rare') w *= 1.8;
    if (weather === 'Storm' && s.fight === 'leap') w *= 1.7;
    pool.push([s, w]);
  }
  let total = 0;
  for (const [, w] of pool) total += w;
  let pick = rand() * total;
  for (const [s, w] of pool) { pick -= w; if (pick <= 0) return s; }
  return pool[0][0];
}

export function rollWeight(s, rand) {
  const skew = Math.pow(rand(), 1.6);
  return +(s.minKg + (s.maxKg - s.minKg) * skew).toFixed(1);
}

export function fishValue(s, kg, freshness, marketMultiplier) {
  const sizeBonus = 0.6 + (kg / s.maxKg) * 1.1;
  return Math.max(1, Math.round(s.price * sizeBonus * freshness * marketMultiplier));
}
