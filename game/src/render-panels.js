// HUD panels: every system labelled big enough to read at 768x480.
// Title, tide clock, market price, order, weather, catch counter,
// tension meter, today's log strip and the honest depth footer.

export function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.save();
  ctx.fillStyle = `rgba(7,14,34,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(242,176,78,0.85)';
  ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

export function label(ctx, text, x, y, size, color, align = 'left', weight = 800) {
  ctx.save();
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = 'rgba(4,8,20,0.85)';
  ctx.fillText(text, x + 2, y + 3);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawTitle(ctx) {
  label(ctx, 'MOON-TIDE MARKET', 768, 62, 60, '#ffe9bd', 'center', 900);
}

export function drawTidePanel(ctx, clock, tide, phaseName) {
  panel(ctx, 28, 28, 372, 104);
  label(ctx, `MOON TIDE ${clock}`, 52, 76, 42, '#eaf6ff');
  label(ctx, `${tide} · ${phaseName.toUpperCase()}`, 52, 116, 28, '#8fd0ff');
}

export function drawMarketPanel(ctx, multiplier, coins) {
  panel(ctx, 1136, 28, 372, 104);
  label(ctx, `DAWN MARKET ×${multiplier.toFixed(1)}`, 1160, 76, 35, '#ffd98a');
  label(ctx, `falls 05:00 · ${coins} coins`, 1160, 116, 28, '#ffe9bd');
}

export function drawOrderWeatherPanel(ctx, orderText, weatherName, baitName, baitCount, spotName) {
  panel(ctx, 28, 152, 430, 176);
  label(ctx, `ORDER: ${orderText}`, 52, 200, 31, '#ffe9bd');
  label(ctx, `WEATHER: ${weatherName.toUpperCase()}`, 52, 242, 31, '#bcd9ff');
  label(ctx, `BAIT: ${baitName.toUpperCase()} ×${baitCount}`, 52, 284, 31, '#a8e6b0');
  label(ctx, spotName.toUpperCase(), 52, 152 + 176 - 16, 24, '#8fd0ff');
}

export function drawCaughtPanel(ctx, caught, kg, logCount) {
  panel(ctx, 1136, 152, 372, 158);
  label(ctx, 'CAUGHT', 1160, 196, 30, '#8fd0ff');
  label(ctx, `${caught}`, 1160, 272, 84, '#ffffff', 'left', 900);
  label(ctx, `${kg.toFixed(1)} kg`, 1296, 272, 46, '#ffd98a', 'left', 900);
  label(ctx, `LOG ${logCount}/36 species`, 1160, 302, 27, '#a8e6b0');
}

export function drawTensionMeter(ctx, tension, state) {
  const x = 468, y = 138, w = 600, h = 40;
  panel(ctx, x - 22, y - 52, w + 44, 118, 0.82);
  const danger = tension > 78;
  const title = state === 'fight'
    ? (danger ? 'TENSION — EASE OFF!' : 'TENSION — HOLD SPACE TO REEL')
    : 'TENSION';
  label(ctx, title, 768, y - 12, 34, danger ? '#ff8a7a' : '#eaf6ff', 'center', 900);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#43d17c');
  grad.addColorStop(0.55, '#ffd23e');
  grad.addColorStop(0.8, '#ff8a3c');
  grad.addColorStop(1, '#ff3b30');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(18, (w * tension) / 100), h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.stroke();
  // Red zone marker at 78%.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * 0.78 - 2, y - 6, 4, h + 12);
  ctx.restore();
}

export function drawTodayStrip(ctx, caught, kg, coinsToday, crateCount, crateValue) {
  panel(ctx, 28, 806, 760, 62, 0.85);
  label(ctx, `TODAY: ${caught} fish · ${kg.toFixed(1)} kg · ${coinsToday} coins`, 52, 848, 34, '#ffe9bd', 'left', 900);
  panel(ctx, 806, 806, 702, 62, 0.85);
  label(ctx, `CRATE ${crateCount} fish = ${crateValue} coins at market`, 830, 848, 32, '#a8e6b0', 'left', 800);
}

export function drawDepthFooter(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,10,26,0.92)';
  ctx.fillRect(0, 884, 1536, 76);
  ctx.fillStyle = '#f2b04e';
  ctx.fillRect(0, 884, 1536, 4);
  ctx.restore();
  label(ctx, '36 species · 8 spots · 14 baits · 24 orders · 18 shop items · 6 weathers',
    768, 936, 38, '#eaf6ff', 'center', 900);
}

export function drawHintBar(ctx, text) {
  if (!text) return;
  ctx.save();
  ctx.font = '700 29px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 48;
  panel(ctx, 768 - w / 2, 742, w, 52, 0.85);
  ctx.restore();
  label(ctx, text, 768, 778, 29, '#ffe9bd', 'center', 700);
}

export function drawButtons(ctx, buttons, mouse) {
  for (const b of buttons) {
    const hover = mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
    ctx.save();
    ctx.fillStyle = hover ? 'rgba(242,176,78,0.95)' : 'rgba(10,22,48,0.88)';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = '#f2b04e';
    ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    label(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2 + 11, 27, hover ? '#1c1408' : '#ffe9bd', 'center', 800);
  }
}
