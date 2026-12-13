// 24 dawn-market orders and 18 shop items. Orders pay a bonus over the
// stall price; shop gear changes cast reach, tension limit, reel speed
// and which spots the boat can reach.

function order(species, count, minKg, pay, text) {
  return { species, count, minKg, pay, text };
}

export const ORDERS = [
  order('Silver Dace', 3, 0, 60, 'Innkeeper wants 3x Silver Dace for supper'),
  order('Moon Koi', 1, 5, 320, 'Collector pays for a Moon Koi over 5 kg'),
  order('Dock Perch', 4, 0, 70, 'Fish fry Friday: 4x Dock Perch'),
  order('Estuary Mullet', 2, 1.5, 80, 'Smoker needs 2 fat mullet'),
  order('Mist Catfish', 1, 3, 140, 'Marsh stew: one big catfish'),
  order('Reef Snapper', 3, 0, 150, 'Harbour hotel: 3x Reef Snapper'),
  order('Mountain Trout', 2, 1, 160, 'Chef wants leaping trout'),
  order('Harbour Cod', 2, 2, 130, 'Salt-cod barrels to fill'),
  order('Moonlake Carp', 2, 2.5, 110, 'Wedding feast carp, 2 of them'),
  order('Fog Eel', 2, 0, 120, 'Jellied eel stall restock'),
  order('Glass Herring', 5, 0, 90, 'Pickle jars: 5 glass herring'),
  order('Aurora Salmon', 1, 4, 380, 'One aurora salmon, whole, for the mayor'),
  order('Ember Pike', 1, 4, 300, 'Trophy pike wanted alive-ish'),
  order('Starlit Sturgeon', 1, 6, 420, 'Caviar house buys sturgeon'),
  order('Lantern Minnow', 6, 0, 55, 'Bait shop buys minnows by the jar'),
  order('Coral Grouper', 1, 3.5, 200, 'Grouper for the reef festival'),
  order('Coldstream Grayling', 3, 0, 110, 'Fly club dinner: 3 grayling'),
  order('Rusty Dogfish', 2, 0, 120, 'Rock-salmon for the chip shop'),
  order('Deepwater Ling', 1, 4, 220, 'Ling for the winter stores'),
  order('Abyss Lanternfish', 2, 0, 300, 'Alchemist pays for living light'),
  order('Velvet Ray', 1, 6, 400, 'Ray wings for the dawn banquet'),
  order('Tide Runner', 2, 2, 170, 'Runners for the tide race feast'),
  order('Pearl Goby', 3, 0, 150, 'Pearl gobies for the jeweller'),
  order('Ink Squid', 2, 0, 140, 'Ink for the harbour scribe'),
];

function item(name, kind, price, stat, amount, text) {
  return { name, kind, price, stat, amount, text };
}

export const SHOP_ITEMS = [
  item('Willow Rod', 'rod', 60, 'castReach', 1.15, 'Casts 15% farther'),
  item('Carbon Rod', 'rod', 180, 'castReach', 1.3, 'Casts 30% farther'),
  item('Moonwood Rod', 'rod', 450, 'castReach', 1.5, 'Casts half again as far'),
  item('Tidecaller Rod', 'rod', 900, 'castReach', 1.75, 'Reaches the deep current'),
  item('Braided Line', 'line', 70, 'tensionMax', 1.2, 'Holds 20% more tension'),
  item('Steel Leader', 'line', 200, 'tensionMax', 1.45, 'Holds 45% more tension'),
  item('Silverthread Line', 'line', 480, 'tensionMax', 1.8, 'Nearly unbreakable'),
  item('Moonspun Line', 'line', 950, 'tensionMax', 2.4, 'Spun from tide-light'),
  item('Cork Float', 'float', 40, 'biteWindow', 1.3, 'Bites read 30% longer'),
  item('Lantern Float', 'float', 150, 'biteWindow', 1.7, 'Glows when they bite'),
  item('Star Float', 'float', 380, 'biteWindow', 2.2, 'You cannot miss a bite'),
  item('Rowboat', 'boat', 250, 'spotAccess', 2, 'Reach Moon Lake and the Marsh'),
  item('Sail Skiff', 'boat', 650, 'spotAccess', 4, 'Reach Reef and Mountain River'),
  item('Tide Barge', 'boat', 1400, 'spotAccess', 7, 'Reach every water, even the Hollow'),
  item('Moon Moth Jar x12', 'bait', 80, 'baitStock', 12, 'Twelve moon moths'),
  item('Glow Grub Tin x8', 'bait', 100, 'baitStock', 8, 'Eight glow grubs'),
  item('Dawn Pearl x3', 'bait', 70, 'baitStock', 3, 'Three dawn pearls'),
  item('Silver Fly Box x10', 'bait', 85, 'baitStock', 10, 'Ten silver flies'),
];

export function orderProgress(orderDef, crate) {
  const matching = crate.filter((f) => f.species === orderDef.species && f.kg >= orderDef.minKg);
  return Math.min(matching.length, orderDef.count);
}

export function orderReady(orderDef, crate) {
  return orderProgress(orderDef, crate) >= orderDef.count;
}

// Sell the whole crate at the dawn stall. Freshness and the falling
// market multiplier decide what the night was worth.
export function sellCrate(crate, multiplier, fishValueFn, speciesByName) {
  let coins = 0;
  for (const fish of crate) {
    coins += fishValueFn(speciesByName(fish.species), fish.kg, fish.freshness, multiplier);
  }
  return coins;
}

export function crateValue(crate, multiplier, fishValueFn, speciesByName) {
  return sellCrate(crate, multiplier, fishValueFn, speciesByName);
}
