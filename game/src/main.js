// Bootstrap: canvas, keyboard + mouse input, animation loop.
import { MoonTideMarket, STAGE_W, STAGE_H } from './game-loop.js';
import { shotFromUrl, applyShotState } from './shots.js';
import { ensureAudio } from './audio.js';

const canvas = document.getElementById('stage');
canvas.width = STAGE_W;
canvas.height = STAGE_H;
const game = new MoonTideMarket(canvas);
const shot = shotFromUrl();
const frozen = applyShotState(game, shot);

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

canvas.addEventListener('pointermove', (e) => {
  const p = toStage(e);
  game.mouse.x = p.x; game.mouse.y = p.y;
});
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = toStage(e);
  game.mouse.x = p.x; game.mouse.y = p.y;
  if (game.clickAt(p.x, p.y)) return;
  game.mouse.down = true;
  game.pressAction();
});
window.addEventListener('pointerup', () => {
  game.mouse.down = false;
  game.releaseAction();
});
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (e.repeat) return;
  ensureAudio();
  if (key === ' ') {
    e.preventDefault();
    game.keys.add(' ');
    game.pressAction();
  } else if (key === 'q') game.cycleBait();
  else if (key === 'b') game.panelMode = game.panelMode === 'shop' ? null : 'shop';
  else if (key === 'l') game.panelMode = game.panelMode === 'log' ? null : 'log';
  else if (key === 'm') game.panelMode = game.panelMode === 'market' ? null : 'market';
  else if (key === 'escape') game.panelMode = null;
  else if (key >= '1' && key <= '8') game.travelToSpot(Number(key) - 1);
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ') {
    game.keys.delete(' ');
    game.releaseAction();
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) game.update(dt);
  game.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless playtest hook: lets a test drive cast, bite, fight, sell, buy.
window.__game = game;
