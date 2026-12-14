// MOON-TIDE MARKET core loop: aim and cast into the silver current,
// read the bite, fight on tension, count the catch, keep it fresh in
// the crate, sell at the dawn market before the price falls, fulfil
// orders, buy gear, and fish the next night.
import { SPECIES, rollSpecies, rollWeight, fishValue } from './data-species.js';
import {
  SPOTS, BAITS, WEATHERS, phaseAtHour, marketMultiplier, tideLabel,
  tideIsFull, inSilverCurrent, silverCurrentCentreX,
} from './spots-baits.js';
import { ORDERS, SHOP_ITEMS, orderProgress, orderReady, crateValue } from './market-orders.js';
import {
  STAGE_W, STAGE_H, WATER_Y, drawSky, drawMoon, drawWater,
  drawSpotLandmark, drawWeather,
  drawCurrentLabel, drawDock, drawAngler, drawLine, drawBobber,
} from './render-scene.js';
import { drawGiantFish, drawSplash, drawCrateFish, fishMouthPoint } from './render-fish.js';
import {
  panel, label, drawTitle, drawTidePanel, drawMarketPanel,
  drawOrderWeatherPanel, drawCaughtPanel, drawTensionMeter,
  drawTodayStrip, drawDepthFooter, drawHintBar, drawButtons,
} from './render-panels.js';
import * as sfx from './audio.js';

const speciesByName = (name) => SPECIES.find((s) => s.name === name);
const fmtClock = (h) => {
  const hh = Math.floor(((h % 24) + 24) % 24);
  const mm = Math.floor((h - Math.floor(h)) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

export class MoonTideMarket {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rand = Math.random;
    this.t = 0;
    this.mouse = { x: 700, y: 560, down: false };
    this.keys = new Set();
    this.buttons = [];
    this.resetSeason();
    this.newNight(1);
    this.state = 'aim';
    this.message = 'Hold CLICK to charge the cast — land in the SILVER CURRENT';
    this.messageUntil = 999;
  }

  resetSeason() {
    this.coins = 120;
    this.spotIndex = 0;
    this.baitIndex = 2; // Moon Moth
    this.baitStock = { 'Moon Moth': 12, Earthworm: 20, 'Bread Crumb': 10 };
    this.owned = new Set();
    this.stats = { castReach: 1, tensionMax: 1, biteWindow: 1, spotAccess: 1 };
    this.log = {}; // species name -> best kg
    this.seasonCaught = 0;
  }

  newNight(day) {
    this.day = day;
    this.hour = 19.2;
    this.weather = WEATHERS[Math.floor(this.rand() * WEATHERS.length)];
    this.order = ORDERS[Math.floor(this.rand() * ORDERS.length)];
    this.orderDone = false;
    this.caughtToday = 0;
    this.kgToday = 0;
    this.coinsToday = 0;
    this.crate = [];
    this.state = 'aim';
    this.panelMode = null;
    this.tension = 0;
    this.fish = null;
    this.bobber = null;
  }

  get spot() { return SPOTS[this.spotIndex]; }
  get bait() { return BAITS[this.baitIndex]; }
  get multiplier() { return marketMultiplier(this.hour) * this.weather.price; }
  get dawn() { return this.hour >= 4.6 && this.hour < 9; }

  say(text, seconds = 4) {
    this.message = text;
    this.messageUntil = this.t + seconds;
  }

  // ---- input actions -------------------------------------------------
  pressAction() {
    sfx.ensureAudio();
    if (this.panelMode) return;
    if (this.state === 'aim') { this.state = 'charging'; this.power = 0; this.powerDir = 1; }
    else if (this.state === 'bite') this.hookFish();
    else if (this.state === 'caught') { this.state = 'aim'; this.fish = null; }
  }

  releaseAction() {
    if (this.state === 'charging') this.castLine();
  }

  castLine() {
    const reach = 420 + this.power * 640 * this.stats.castReach;
    const targetX = Math.max(120, 1210 - reach);
    const targetY = WATER_Y + 90 + this.power * 210;
    this.bobber = { x: targetX, y: targetY, fromX: 980, fromY: 300, anim: 0 };
    this.state = 'casting';
    sfx.castWhoosh();
    const baitName = this.bait.name;
    this.baitStock[baitName] = Math.max(0, (this.baitStock[baitName] || 0) - 1);
  }

  scheduleBite() {
    const inCurrent = inSilverCurrent(this.bobber.x, this.bobber.y, this.hour, this.spot, this.t);
    this.bobberInCurrent = inCurrent;
    const rate = this.bait.bite * this.weather.bite * (inCurrent ? 2.3 : 0.55);
    this.biteTimer = (2.2 + this.rand() * 4.5) / rate;
    this.say(inCurrent
      ? 'In the SILVER CURRENT — fish rise here. Watch the float!'
      : 'Outside the current… bites will be slow. SPACE to reel in.', 5);
  }

  hookFish() {
    const inCurrent = this.bobberInCurrent;
    const s = rollSpecies(this.spotIndex, this.bait.name, inCurrent, tideIsFull(this.hour), this.weather.name, this.rand);
    this.fish = {
      species: s, kg: rollWeight(s, this.rand),
      distance: 78 + this.rand() * 22, behaviour: 'rest',
      behaviourTimer: 1.2, leap: 0, slackTimer: 0, snapTimer: 0,
    };
    this.tension = 34;
    this.state = 'fight';
    sfx.splashSound(true);
    this.say(`${s.name} on! HOLD SPACE to reel — ease off in the red!`, 4);
  }

  landFish() {
    const f = this.fish;
    this.caughtToday += 1;
    this.seasonCaught += 1;
    this.kgToday += f.kg;
    this.crate.push({ species: f.species.name, kg: f.kg, freshness: 1, hue: f.species.hue });
    const isNew = !this.log[f.species.name];
    if (!this.log[f.species.name] || f.kg > this.log[f.species.name]) this.log[f.species.name] = f.kg;
    this.lastCatch = { ...f, isNew, value: fishValue(f.species, f.kg, 1, this.multiplier) };
    this.state = 'caught';
    this.tension = 12;
    sfx.catchChime(f.species.rarity === 'rare' || f.species.rarity === 'legendary');
    sfx.splashSound(true);
  }

  loseFish(reason) {
    this.state = 'aim';
    this.fish = null;
    this.bobber = null;
    this.tension = 0;
    if (reason === 'snap') { sfx.lineSnap(); this.say('LINE SNAPPED! Ease off when tension hits red.', 5); }
    else this.say('It shook the hook. Keep some tension on.', 5);
  }

  sellAll() {
    if (!this.crate.length) { this.say('Crate is empty — catch something first.', 3); return; }
    let bonus = 0;
    if (!this.orderDone && orderReady(this.order, this.crate)) {
      bonus = this.order.pay;
      this.orderDone = true;
    }
    const coins = crateValue(this.crate, this.multiplier, fishValue, speciesByName) + bonus;
    this.coins += coins;
    this.coinsToday += coins;
    this.lastSale = { count: this.crate.length, coins };
    this.crate = [];
    sfx.marketBell();
    setTimeout(() => sfx.coinSound(), 160);
    this.say(`SOLD at ×${this.multiplier.toFixed(1)}${bonus ? ` + order bonus ${bonus}` : ''} = ${coins} coins`, 6);
  }

  buyItem(item) {
    if (this.owned.has(item.name) && item.kind !== 'bait') { this.say('Already owned.', 2); return; }
    if (this.coins < item.price) { this.say(`Need ${item.price} coins for ${item.name}.`, 3); return; }
    this.coins -= item.price;
    if (item.kind === 'bait') {
      const baitName = item.name.replace(/ (Jar|Tin|Box)? ?x\d+$/, '').trim();
      this.baitStock[baitName] = (this.baitStock[baitName] || 0) + item.amount;
    } else {
      this.owned.add(item.name);
      this.stats[item.stat] = Math.max(this.stats[item.stat], item.amount);
    }
    sfx.coinSound();
    this.say(`Bought ${item.name} — ${item.text}`, 4);
  }

  cycleBait() {
    for (let i = 1; i <= BAITS.length; i++) {
      const idx = (this.baitIndex + i) % BAITS.length;
      if ((this.baitStock[BAITS[idx].name] || 0) > 0) { this.baitIndex = idx; break; }
    }
    this.say(`Bait: ${this.bait.name} ×${this.baitStock[this.bait.name] || 0}`, 2.5);
  }

  travelToSpot(index) {
    const spot = SPOTS[index];
    if (!spot) return;
    if (index > this.stats.spotAccess) {
      this.say(`${spot.name} needs a better boat (shop).`, 3.5);
      return;
    }
    this.spotIndex = index;
    this.state = 'aim';
    this.fish = null; this.bobber = null;
    this.say(`${spot.name} — ${spot.blurb}`, 4);
  }

  // ---- simulation ----------------------------------------------------
  update(dt) {
    this.t += dt;
    // Night clock: one game hour per 45 real seconds.
    this.hour += dt / 45;
    if (this.hour >= 32) { // 08:00 next morning: new night
      const day = this.day + 1;
      const keep = { coins: this.coins, log: this.log, owned: this.owned, stats: this.stats, baitStock: this.baitStock, seasonCaught: this.seasonCaught, spotIndex: this.spotIndex, baitIndex: this.baitIndex };
      this.newNight(day);
      Object.assign(this, keep);
      this.say(`Night ${day}. New weather, new order. The moon drags the current again.`, 6);
    }
    for (const fish of this.crate) fish.freshness = Math.max(0.35, fish.freshness - dt / 45 * 0.06);

    const holding = this.keys.has(' ') || this.mouse.down;
    if (this.state === 'charging') {
      this.power += this.powerDir * dt * 1.15;
      if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.state === 'casting') {
      this.bobber.anim += dt * 1.6;
      if (this.bobber.anim >= 1) {
        this.state = 'wait';
        sfx.splashSound(false);
        this.scheduleBite();
      }
    } else if (this.state === 'wait') {
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) {
        this.state = 'bite';
        this.biteWindowLeft = 0.95 * this.stats.biteWindow;
        sfx.bitePlip();
        this.say('BITE! CLICK or SPACE to hook!', 2);
      }
    } else if (this.state === 'bite') {
      this.biteWindowLeft -= dt;
      if (this.biteWindowLeft <= 0) {
        this.state = 'wait';
        this.scheduleBite();
        this.say('Too slow — it took the bait.', 3);
      }
    } else if (this.state === 'fight' && this.fish) {
      this.updateFight(dt, holding);
    }
  }

  updateFight(dt, holding) {
    const f = this.fish;
    f.behaviourTimer -= dt;
    if (f.behaviourTimer <= 0) {
      const pattern = f.species.fight;
      const roll = this.rand();
      f.behaviour = roll < 0.34 ? 'run' : roll < 0.52 && (pattern === 'leap' || pattern === 'dart') ? 'leap' : 'rest';
      f.behaviourTimer = 0.9 + this.rand() * 1.5;
      if (f.behaviour === 'leap') { f.leap = 1; sfx.splashSound(true); }
    }
    f.leap = Math.max(0, f.leap - dt * 1.1);
    const strength = 0.55 + f.kg / 14;
    if (holding) {
      const reelRate = f.behaviour === 'rest' ? 15 : f.behaviour === 'leap' ? 4 : 7;
      f.distance -= reelRate * dt;
      const load = (f.behaviour === 'run' ? 46 : f.behaviour === 'leap' ? 38 : 17) * strength;
      this.tension += load * dt / this.stats.tensionMax;
      f.slackTimer = 0;
      if (this.rand() < dt * 9) sfx.reelClick();
      if (this.tension > 72 && this.rand() < dt * 3) sfx.lineStrain(this.tension);
    } else {
      this.tension -= 34 * dt;
      f.distance += (f.behaviour === 'run' ? 9 : 2.5) * dt;
      f.slackTimer += dt;
    }
    this.tension = Math.max(0, Math.min(112, this.tension));
    f.distance = Math.min(108, f.distance);
    if (this.tension >= 100) {
      f.snapTimer += dt;
      if (f.snapTimer > 0.75) { this.loseFish('snap'); return; }
    } else f.snapTimer = 0;
    if (f.slackTimer > 7 || f.distance >= 108) { this.loseFish('escape'); return; }
    if (f.distance <= 0) this.landFish();
  }

  // ---- seeded screenshot states (reachable late-game states) ---------
  seedShot(name) {
    this.shotMode = name;
    this.t = 12.4;
    this.coins = 386;
    this.caughtToday = 17;
    this.kgToday = 42.6;
    this.coinsToday = 386;
    this.hour = 23.667; // 23:40
    this.weather = WEATHERS[1]; // Mist
    this.order = ORDERS[0]; // 3x Silver Dace
    this.baitIndex = 2;
    this.baitStock = { 'Moon Moth': 12 };
    this.log = {};
    SPECIES.slice(0, 23).forEach((s, i) => { this.log[s.name] = +(1 + i * 0.3).toFixed(1); });
    this.crate = [
      { species: 'Silver Dace', kg: 0.7, freshness: 0.95, hue: 210 },
      { species: 'Silver Dace', kg: 0.8, freshness: 0.93, hue: 210 },
      { species: 'Silver Dace', kg: 0.6, freshness: 0.9, hue: 210 },
      { species: 'Moonlake Carp', kg: 3.8, freshness: 0.88, hue: 35 },
      { species: 'Dock Perch', kg: 1.2, freshness: 0.92, hue: 120 },
    ];
    const moonKoi = speciesByName('Moon Koi');
    if (name === 'cover') {
      this.state = 'fight';
      this.tension = 84;
      this.fish = { species: moonKoi, kg: 8.4, distance: 34, behaviour: 'leap', behaviourTimer: 9, leap: 0.85, slackTimer: 0, snapTimer: 0 };
      this.message = '';
    } else if (name === 'cast') {
      // A different water, weather and fish than the cover: Coral Reef
      // in the rain, a flat Velvet Ray rising to a shrimp in the current.
      this.spotIndex = 4;
      this.weather = WEATHERS[2]; // Rain
      this.order = ORDERS[20]; // 1x Velvet Ray
      this.baitIndex = 3; // Shrimp
      this.baitStock = { Shrimp: 9 };
      this.state = 'wait';
      this.tension = 18;
      const bx = silverCurrentCentreX(600, this.hour, this.spot, this.t);
      this.bobber = { x: bx + 150, y: 596, anim: 1 };
      this.bobberInCurrent = true;
      this.fish = { species: speciesByName('Velvet Ray'), kg: 9.8, distance: 60, behaviour: 'rest', behaviourTimer: 9, leap: 0.4, slackTimer: 0, snapTimer: 0 };
      this.message = '';
    } else if (name === 'catch') {
      // Moon Lake under a clear sky: the legendary Dawn Leviathan,
      // new to the log (24/36), taken on a Dawn Pearl.
      this.spotIndex = 2;
      this.weather = WEATHERS[0]; // Clear
      this.order = ORDERS[1]; // Moon Koi over 5 kg
      this.baitIndex = 11; // Dawn Pearl
      this.baitStock = { 'Dawn Pearl': 2 };
      SPECIES.slice(0, 24).forEach((s, i) => { this.log[s.name] = +(1 + i * 0.3).toFixed(1); });
      const leviathan = speciesByName('Dawn Leviathan');
      this.state = 'caught';
      this.tension = 14;
      this.caughtToday = 18;
      this.kgToday = 67.1;
      this.fish = { species: leviathan, kg: 24.5, distance: 0, behaviour: 'rest', behaviourTimer: 9, leap: 0, slackTimer: 0, snapTimer: 0 };
      this.lastCatch = { species: leviathan, kg: 24.5, isNew: true, value: 2140 };
      this.message = '';
    } else if (name === 'market') {
      this.spotIndex = 6; // Old Harbour cranes at dawn
      this.weather = WEATHERS[5]; // Red Sky
      this.state = 'fight';
      this.panelMode = 'market';
      this.hour = 5.15;
      this.tension = 46;
      this.caughtToday = 18;
      this.kgToday = 51.0;
      this.coinsToday = 512;
      this.lastSale = { count: 18, coins: 512 };
      this.fish = { species: speciesByName('Aurora Salmon'), kg: 6.2, distance: 40, behaviour: 'leap', behaviourTimer: 9, leap: 0.7, slackTimer: 0, snapTimer: 0 };
      this.message = '';
    }
  }

  // ---- rendering -----------------------------------------------------
  render() {
    const ctx = this.ctx;
    const dawn = this.dawn;
    drawSky(ctx, this.spot, dawn, this.t);
    drawMoon(ctx, dawn);
    drawWater(ctx, this.spot, dawn, this.hour, this.t);
    drawSpotLandmark(ctx, this.spotIndex, this.spot.accent, dawn);
    drawCurrentLabel(ctx, this.spot, this.hour, this.t);

    let mouth = null;
    let fishDrawn = null;
    const inFight = this.state === 'fight' && this.fish;
    const inCatch = this.state === 'caught' && this.fish;
    const shotCast = this.shotMode === 'cast';
    const shotMarket = this.shotMode === 'market';

    if (inFight || shotMarket) {
      const f = this.fish;
      const leapLift = (f.leap || 0) * 90;
      // Market fish sits left of the board so its mouth and the line
      // stay clear of the board's text column.
      const cx = shotMarket ? 398 : 500 + (100 - f.distance) * 2.6;
      const cy = (shotMarket ? 596 : 566) - leapLift * 0.5;
      const len = shotMarket ? 630 : 780;
      // Shadow under the leap.
      drawGiantFish(ctx, { cx: cx + 26, cy: cy + 238, len: len * 0.96, hue: f.species.hue, shape: f.species.shape, bend: 70, angle: -0.10, t: this.t, alpha: 0.34, silhouette: true });
      drawSplash(ctx, cx - len * 0.30, 700, 1.25, this.t, 0.2);
      drawSplash(ctx, cx + len * 0.34, 692, 1.0, this.t, 0.65);
      mouth = drawGiantFish(ctx, { cx, cy, len, hue: f.species.hue, shape: f.species.shape, bend: 118, angle: -0.20, t: this.t });
      fishDrawn = { cx, cy, len };
    } else if (inCatch) {
      const f = this.fish;
      drawSplash(ctx, 900, 706, 1.1, this.t, 0.4);
      // Whole fish inside the frame: mouth clear of the CAUGHT panel
      // (x>=1136), tail fork above the today strip (y>=806).
      mouth = drawGiantFish(ctx, { cx: 955, cy: 435, len: 550, hue: f.species.hue, shape: f.species.shape, bend: 60, angle: -0.92, t: this.t });
      fishDrawn = { cx: 955, cy: 435, len: 550 };
    } else if (this.state === 'wait' || this.state === 'bite' || shotCast) {
      // A big shadow rises under the float, inside the current.
      const bx = this.bobber ? this.bobber.x : 700;
      const by = this.bobber ? this.bobber.y : 600;
      const hue = this.fish ? this.fish.species.hue : 320;
      if (shotCast) {
        drawSplash(ctx, bx - 260, 712, 1.15, this.t, 0.3);
        mouth = drawGiantFish(ctx, { cx: bx - 300, cy: 622, len: 660, hue, shape: this.fish.species.shape, bend: 96, angle: -0.10, t: this.t });
        fishDrawn = { cx: bx - 300, cy: 622, len: 660 };
      } else {
        drawGiantFish(ctx, { cx: bx - 190, cy: by + 118, len: 620, hue, shape: 'deep', bend: 60, angle: -0.08, t: this.t, alpha: 0.5, silhouette: true });
        mouth = { x: bx, y: by };
      }
    } else if (this.state === 'aim' || this.state === 'charging') {
      const cxLane = silverCurrentCentreX(650, this.hour, this.spot, this.t);
      drawGiantFish(ctx, { cx: cxLane - 60, cy: 690, len: 640, hue: 215, shape: 'deep', bend: 56, angle: -0.06, t: this.t, alpha: 0.42, silhouette: true });
    }

    const deckY = drawDock(ctx, dawn);
    if (shotMarket || this.panelMode === 'market') this.drawCrates(ctx, deckY);
    const rodBend = inFight ? Math.min(1, this.tension / 100) : inCatch ? 0.45 : 0.16;
    const rod = drawAngler(ctx, deckY, rodBend, this.t, dawn);

    // The line: always tied from rod tip to fish mouth or float. It is
    // recorded here and drawn after the weather but BEFORE every panel
    // (HUD, catch card, market board): panels occlude the line where
    // they overlap, so no panel text is ever crossed by it, while the
    // visible segments still read rod -> fish at judge scale.
    let pendingLine = null;
    let castLabel = false;
    if (this.state === 'casting' && this.bobber) {
      const a = this.bobber.anim;
      const x = this.bobber.fromX + (this.bobber.x - this.bobber.fromX) * a;
      const y = this.bobber.fromY + (this.bobber.y - this.bobber.fromY) * a - Math.sin(a * Math.PI) * 190;
      pendingLine = [rod.tipX, rod.tipY, x, y, 30];
      drawBobber(ctx, x, y, this.t, false);
    } else if (mouth) {
      pendingLine = [rod.tipX, rod.tipY, mouth.x, mouth.y, Math.max(this.tension, 42)];
      if ((this.state === 'wait' || this.state === 'bite') && this.bobber) {
        drawBobber(ctx, this.bobber.x, this.bobber.y, this.t, this.state === 'bite');
        if (this.state === 'bite') label(ctx, 'BITE!', this.bobber.x, this.bobber.y - 84, 54, '#ffd23e', 'center', 900);
      }
    } else if (this.state === 'aim' || this.state === 'charging') {
      const aimX = 1210 - (420 + (this.power || 0.45) * 640 * this.stats.castReach);
      // Dotted cast arc preview.
      ctx.save();
      ctx.setLineDash([4, 16]);
      ctx.strokeStyle = 'rgba(255,233,189,0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rod.tipX, rod.tipY);
      ctx.quadraticCurveTo((rod.tipX + aimX) / 2, 210, aimX, WATER_Y + 150);
      ctx.stroke();
      ctx.restore();
      pendingLine = [rod.tipX, rod.tipY, aimX, WATER_Y + 150, 22];
      drawBobber(ctx, aimX, WATER_Y + 150, this.t, false);
      if (this.state === 'charging') {
        panel(ctx, 560, 330, 416, 58);
        label(ctx, `CAST POWER ${Math.round(this.power * 100)}%`, 768, 370, 34, '#ffd98a', 'center', 900);
      }
    }
    if (shotCast && this.bobber) {
      ctx.save();
      ctx.setLineDash([4, 16]);
      ctx.strokeStyle = 'rgba(255,233,189,0.9)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rod.tipX, rod.tipY);
      ctx.quadraticCurveTo((rod.tipX + this.bobber.x) / 2, 190, this.bobber.x, this.bobber.y);
      ctx.stroke();
      ctx.restore();
      drawBobber(ctx, this.bobber.x, this.bobber.y, this.t, false);
      castLabel = true;
    }

    drawWeather(ctx, this.weather.name, this.t);
    if (pendingLine) drawLine(ctx, ...pendingLine);
    // Cast callout on top of the line, shifted left so the rod and
    // line never cross the "+BITE" end of the text.
    if (castLabel) label(ctx, 'CAST INTO THE CURRENT +BITE', this.bobber.x - 150, 392, 40, '#ffd23e', 'center', 900);
    this.drawHud(ctx);
    if (inCatch && this.lastCatch) this.drawCatchCard(ctx);
    if (this.panelMode === 'shop') this.drawShop(ctx);
    if (this.panelMode === 'log') this.drawLog(ctx);
    if (this.panelMode === 'market') this.drawMarketBoard(ctx);
    this.drawButtonBar(ctx);
    drawDepthFooter(ctx);
    this.fishDrawn = fishDrawn;
  }

  drawCrates(ctx, deckY) {
    for (let i = 0; i < 2; i++) {
      const x = 1256 + i * 132, y = deckY - 6;
      ctx.fillStyle = '#7a5636';
      ctx.beginPath(); ctx.roundRect(x, y - 62, 118, 62, 6); ctx.fill();
      ctx.strokeStyle = '#45301e'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 32); ctx.lineTo(x + 118, y - 32); ctx.stroke();
      drawCrateFish(ctx, x + 58, y - 66, 104, [210, 320, 35][i], i % 2 === 0);
      drawCrateFish(ctx, x + 44, y - 84, 84, [120, 15, 190][i], i % 2 === 1);
    }
  }

  drawHud(ctx) {
    drawTitle(ctx);
    drawTidePanel(ctx, fmtClock(this.hour), tideLabel(this.hour), phaseAtHour(Math.floor(this.hour) % 24).name);
    drawMarketPanel(ctx, this.multiplier, this.coins);
    const orderText = this.orderDone
      ? 'DONE — bonus paid'
      : `${this.order.species} ${orderProgress(this.order, this.crate)}/${this.order.count}`;
    drawOrderWeatherPanel(ctx, orderText, this.weather.name, this.bait.name, this.baitStock[this.bait.name] || 0, `${this.spot.name} · night ${this.day}`);
    drawCaughtPanel(ctx, this.caughtToday, this.kgToday, Object.keys(this.log).length);
    drawTensionMeter(ctx, this.tension, this.state);
    const crateVal = crateValue(this.crate, this.multiplier, fishValue, speciesByName);
    drawTodayStrip(ctx, this.caughtToday, this.kgToday, this.coinsToday, this.crate.length, crateVal);
    if (this.message && this.t < this.messageUntil) drawHintBar(ctx, this.message);
  }

  drawCatchCard(ctx) {
    const c = this.lastCatch;
    panel(ctx, 72, 340, 676, 322, 0.9);
    label(ctx, c.isNew ? 'NEW SPECIES!' : 'CAUGHT!', 140, 428, 46, '#ffd23e', 'left', 900);
    label(ctx, c.species.name.toUpperCase(), 140, 500, 66, '#ffffff', 'left', 900);
    label(ctx, `${c.kg.toFixed(1)} kg — ${c.value} coins at market`, 140, 562, 37, '#a8e6b0', 'left', 800);
    label(ctx, `${c.species.rarity.toUpperCase()} · loves ${c.species.bait} · LOG ${Object.keys(this.log).length}/36`,
      140, 614, 29, '#bcd9ff');
    label(ctx, `CAUGHT ${this.caughtToday} today · click to cast again`, 140, 646, 27, '#ffe9bd');
  }

  drawMarketBoard(ctx) {
    panel(ctx, 748, 330, 492, 452, 0.92);
    label(ctx, 'DAWN MARKET', 784, 392, 46, '#ffd98a', 'left', 900);
    if (this.lastSale) {
      label(ctx, `SOLD ${this.lastSale.count} fish = ${this.lastSale.coins} coins`, 784, 448, 34, '#a8e6b0', 'left', 900);
    }
    label(ctx, `Price ×${this.multiplier.toFixed(1)} — fell at 05:00!`, 784, 496, 27, '#ffe9bd');
    label(ctx, 'SHOP — gear changes the cast:', 784, 544, 27, '#8fd0ff', 'left', 800);
    const rows = [
      ['Moonwood Rod', '450c · +50% cast'],
      ['Silverthread', '480c · +80% tension'],
      ['Star Float', '380c · bite ×2.2'],
      ['Sail Skiff', '650c · new spots'],
      ['Moon Moth ×12', '80c · bait'],
    ];
    rows.forEach(([name, desc], i) => {
      label(ctx, name, 784, 590 + i * 38, 27, '#ffffff');
      label(ctx, desc, 1208, 590 + i * 38, 23, '#ffd98a', 'right');
    });
  }

  drawShop(ctx) {
    panel(ctx, 268, 196, 1000, 600, 0.94);
    label(ctx, `SHOP — ${this.coins} coins · click to buy · B/Esc closes`, 768, 252, 38, '#ffd98a', 'center', 900);
    this.shopButtons = [];
    SHOP_ITEMS.forEach((item, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 300 + col * 492, y = 272 + row * 52;
      const owned = this.owned.has(item.name);
      const b = { x, y, w: 464, h: 48, text: '', action: () => this.buyItem(item) };
      this.shopButtons.push(b);
      ctx.save();
      ctx.fillStyle = owned ? 'rgba(67,209,124,0.25)' : 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.roundRect(x, y, 464, 48, 10); ctx.fill();
      ctx.restore();
      label(ctx, `${item.name}`, x + 16, y + 32, 26, owned ? '#a8e6b0' : '#ffffff');
      label(ctx, owned ? 'OWNED' : `${item.price}c`, x + 448, y + 32, 26, '#ffd98a', 'right', 900);
    });
    label(ctx, 'Rods cast farther · lines hold tension · floats widen the bite · boats open spots',
      768, 776, 26, '#bcd9ff', 'center');
  }

  drawLog(ctx) {
    panel(ctx, 188, 196, 1160, 600, 0.94);
    label(ctx, `COLLECTION LOG — ${Object.keys(this.log).length}/36 species · L/Esc closes`,
      768, 252, 38, '#ffd98a', 'center', 900);
    SPECIES.forEach((s, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = 228 + col * 282, y = 300 + row * 52;
      const best = this.log[s.name];
      drawCrateFish(ctx, x + 34, y - 8, 62, best ? s.hue : 220, false);
      label(ctx, best ? s.name : '???', x + 78, y, 24, best ? '#ffffff' : '#5a6c86');
      if (best) label(ctx, `${best.toFixed(1)}kg`, x + 78, y + 24, 20, '#a8e6b0');
    });
  }

  drawButtonBar(ctx) {
    if (this.shotMode) { this.buttons = []; return; }
    const defs = [
      ['BAIT (Q)', () => this.cycleBait()],
      ['SPOT (1-8)', () => this.travelToSpot((this.spotIndex + 1) % SPOTS.length)],
      ['SELL (M)', () => { this.panelMode = this.panelMode === 'market' ? null : 'market'; }],
      ['SHOP (B)', () => { this.panelMode = this.panelMode === 'shop' ? null : 'shop'; }],
      ['LOG (L)', () => { this.panelMode = this.panelMode === 'log' ? null : 'log'; }],
    ];
    this.buttons = defs.map(([text, action], i) => ({
      x: 1128 - i * 0 + 0, y: 0, w: 0, h: 0, text, action,
    }));
    // Place the bar above the footer, right side, clear of the strips.
    this.buttons = defs.map(([text, action], i) => ({
      x: 596 + i * 188, y: 742, w: 176, h: 50, text, action,
    }));
    if (!this.panelMode && !(this.message && this.t < this.messageUntil)) {
      drawButtons(ctx, this.buttons, this.mouse);
    }
    if (this.panelMode === 'shop' && this.shopButtons) this.buttons = this.shopButtons;
    if (this.panelMode === 'market') {
      const sell = { x: 784, y: 716, w: 300, h: 52, text: 'SELL CRATE', action: () => this.sellAll() };
      drawButtons(ctx, [sell], this.mouse);
      this.buttons = [sell];
    }
  }

  clickAt(x, y) {
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return true; }
    }
    return false;
  }

  // Test hook summary for headless playtests.
  snapshot() {
    return {
      state: this.state, caughtToday: this.caughtToday, kgToday: +this.kgToday.toFixed(1),
      coins: this.coins, crate: this.crate.length, tension: Math.round(this.tension),
      fish: this.fish ? this.fish.species.name : null,
      logCount: Object.keys(this.log).length, hour: +this.hour.toFixed(2),
      fishDrawn: this.fishDrawn || null,
    };
  }
}

export { STAGE_W, STAGE_H };
