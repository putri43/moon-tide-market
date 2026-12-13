// Procedural WebAudio: splashes, reel clicks, line strain, market bell.
// No audio files, nothing loaded over the network.
let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ensureAudio()) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g); g.connect(master);
  o.start(); o.stop(ctx.currentTime + dur);
}

function noiseBurst(dur, gain, filterFreq) {
  if (!ensureAudio()) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(master);
  src.start();
}

export function splashSound(big) {
  noiseBurst(big ? 0.55 : 0.3, big ? 0.6 : 0.35, big ? 900 : 1400);
  tone(big ? 180 : 320, 0.25, 'sine', 0.12, 70);
}

export function castWhoosh() { noiseBurst(0.35, 0.18, 2400); }

export function bitePlip() { tone(880, 0.12, 'sine', 0.25, 1320); }

export function reelClick() { tone(1400 + Math.random() * 400, 0.03, 'square', 0.05); }

export function lineStrain(tension) {
  tone(300 + tension * 9, 0.18, 'sawtooth', 0.04 + tension * 0.0012);
}

export function lineSnap() {
  noiseBurst(0.15, 0.5, 4000);
  tone(1200, 0.3, 'sawtooth', 0.2, 120);
}

export function catchChime(rare) {
  const notes = rare ? [659, 880, 1175, 1568] : [523, 659, 784];
  notes.forEach((n, i) => setTimeout(() => tone(n, 0.35, 'triangle', 0.22), i * 110));
}

export function marketBell() {
  tone(1568, 0.8, 'sine', 0.25);
  tone(2093, 0.6, 'sine', 0.12);
}

export function coinSound() {
  tone(1976, 0.09, 'square', 0.1);
  setTimeout(() => tone(2637, 0.16, 'square', 0.1), 70);
}
