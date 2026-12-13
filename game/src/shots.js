// Screenshot states: ?shot=cover|cast|catch|market seeds a reachable
// late-game state (night 3, 17 fish caught, crate part-full) and
// freezes the clock so the render is stable.
export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return ['cover', 'cast', 'catch', 'market'].includes(shot) ? shot : null;
}

export function applyShotState(game, shot) {
  if (!shot) return false;
  game.seedShot(shot);
  return true;
}
