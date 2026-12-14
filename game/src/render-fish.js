// Procedural giant fish: curved spine, gradient scales, fins, gill, eye.
// The fighting fish is the subject of the frame, drawn at poster size.

function spinePoint(t, len, bend) {
  // t: 0 = tail tip, 1 = mouth. Body arcs like a leaping fish.
  const x = (t - 0.5) * len;
  const y = -Math.sin(t * Math.PI) * bend - (t - 0.5) * bend * 0.55;
  return { x, y };
}

function bodyHalfWidth(t, len, shape) {
  // Poster proportions, not balloon: slimmer bodies, deepest just
  // behind the gill, a real head the eye and mouth can sit on.
  const fat = shape === 'deep' ? 0.116 : shape === 'flat' ? 0.148 : shape === 'long' ? 0.086 : 0.102;
  const profile = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92 + 0.04) * (1 - Math.max(0, t - 0.88) * 0.85);
  return Math.max(2, profile * len * fat);
}

export function fishMouthPoint(cx, cy, len, bend, angle) {
  const p = spinePoint(1, len, bend);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return { x: cx + p.x * cos - p.y * sin, y: cy + p.x * sin + p.y * cos };
}

export function drawGiantFish(ctx, o) {
  const { cx, cy, len, hue, shape = 'deep', bend = 90, angle = -0.18, t = 0, alpha = 1, silhouette = false } = o;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  const N = 42;
  const top = [], bot = [], spine = [];
  for (let i = 0; i <= N; i++) {
    const tt = i / N;
    const p = spinePoint(tt, len, bend);
    const p2 = spinePoint(Math.min(1, tt + 0.02), len, bend);
    let nx = -(p2.y - p.y), ny = (p2.x - p.x);
    const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const w = bodyHalfWidth(tt, len, shape);
    spine.push({ ...p, nx, ny, w, tt });
    top.push({ x: p.x + nx * w, y: p.y + ny * w });
    bot.push({ x: p.x - nx * w * 0.92, y: p.y - ny * w * 0.92 });
  }

  // Tail fin: broad forked fan behind the tail tip, waving with t.
  const tail = spine[0];
  const wave = Math.sin(t * 7) * len * 0.03;
  ctx.beginPath();
  ctx.moveTo(tail.x + len * 0.03, tail.y);
  ctx.quadraticCurveTo(tail.x - len * 0.13, tail.y - len * 0.155 + wave, tail.x - len * 0.19, tail.y - len * 0.175 + wave);
  ctx.quadraticCurveTo(tail.x - len * 0.15, tail.y - len * 0.02, tail.x - len * 0.13, tail.y + len * 0.05);
  ctx.quadraticCurveTo(tail.x - len * 0.12, tail.y + len * 0.10, tail.x - len * 0.175, tail.y + len * 0.155 + wave);
  ctx.quadraticCurveTo(tail.x - len * 0.13, tail.y + len * 0.16, tail.x + len * 0.03, tail.y + len * 0.02);
  ctx.closePath();
  const tailGrad = ctx.createLinearGradient(tail.x - len * 0.24, 0, tail.x, 0);
  if (silhouette) { tailGrad.addColorStop(0, '#0a1a33'); tailGrad.addColorStop(1, '#10294d'); }
  else {
    tailGrad.addColorStop(0, `hsl(${hue} 85% 62% / 0.85)`);
    tailGrad.addColorStop(1, `hsl(${hue} 70% 34%)`);
  }
  ctx.fillStyle = tailGrad;
  ctx.fill();
  // Tail fin rays
  if (!silhouette) {
    ctx.strokeStyle = `hsl(${hue} 90% 78% / 0.55)`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const a = -0.85 + i * 0.28;
      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      ctx.lineTo(tail.x - Math.cos(a) * len * 0.165, tail.y + Math.sin(a) * len * 0.165 + wave * 0.6);
      ctx.stroke();
    }
  }

  // Dorsal fin along the back.
  ctx.beginPath();
  const d0 = spine[10], d1 = spine[22], d2 = spine[30];
  ctx.moveTo(d0.x + d0.nx * d0.w * 0.9, d0.y + d0.ny * d0.w * 0.9);
  ctx.quadraticCurveTo(d1.x + d1.nx * (d1.w + len * 0.13), d1.y + d1.ny * (d1.w + len * 0.13),
    d2.x + d2.nx * d2.w * 0.9, d2.y + d2.ny * d2.w * 0.9);
  ctx.quadraticCurveTo(d1.x + d1.nx * d1.w * 0.8, d1.y + d1.ny * d1.w * 0.8,
    d0.x + d0.nx * d0.w * 0.9, d0.y + d0.ny * d0.w * 0.9);
  ctx.closePath();
  ctx.fillStyle = silhouette ? '#0d2242' : `hsl(${(hue + 40) % 360} 80% 52% / 0.9)`;
  ctx.fill();

  // Body.
  ctx.beginPath();
  ctx.moveTo(top[0].x, top[0].y);
  for (const p of top) ctx.lineTo(p.x, p.y);
  for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y);
  ctx.closePath();
  const bodyGrad = ctx.createLinearGradient(0, -len * 0.24, 0, len * 0.24);
  if (silhouette) {
    bodyGrad.addColorStop(0, '#122c52');
    bodyGrad.addColorStop(0.6, '#0b1e3a');
    bodyGrad.addColorStop(1, '#071426');
  } else {
    bodyGrad.addColorStop(0, `hsl(${hue} 62% 26%)`);
    bodyGrad.addColorStop(0.38, `hsl(${hue} 66% 48%)`);
    bodyGrad.addColorStop(0.62, `hsl(${(hue + 24) % 360} 72% 66%)`);
    bodyGrad.addColorStop(0.85, '#e8f2fb');
    bodyGrad.addColorStop(1, '#b9cfe4');
  }
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    ctx.clip();
    // Scale arcs in rows along the spine.
    ctx.lineWidth = 3.2;
    for (let row = -3; row <= 3; row++) {
      for (let i = 4; i < N - 3; i += 2) {
        const s = spine[i];
        const off = row * s.w * 0.30;
        const px = s.x + s.nx * off, py = s.y + s.ny * off;
        const r = len * 0.038;
        ctx.beginPath();
        ctx.arc(px, py, r, Math.PI * 0.15, Math.PI * 0.95);
        ctx.strokeStyle = row < 0 ? `hsl(${hue} 85% 76% / 0.5)` : 'rgba(255,255,255,0.45)';
        ctx.stroke();
      }
    }
    // Silver lateral stripe catching the moon.
    ctx.beginPath();
    for (let i = 3; i < N - 2; i++) {
      const s = spine[i];
      const px = s.x + s.nx * s.w * 0.12, py = s.y + s.ny * s.w * 0.12;
      if (i === 3) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(240,250,255,0.9)';
    ctx.lineWidth = len * 0.016;
    ctx.lineCap = 'round';
    ctx.stroke();
    // Moon rim-light along the back, deep shadow under the belly.
    ctx.beginPath();
    for (let i = 2; i < N - 1; i++) {
      const s = spine[i];
      const px = s.x + s.nx * s.w * 0.96, py = s.y + s.ny * s.w * 0.96;
      if (i === 2) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(245,252,255,0.95)';
    ctx.lineWidth = len * 0.012;
    ctx.stroke();
    ctx.beginPath();
    for (let i = 2; i < N - 1; i++) {
      const s = spine[i];
      const px = s.x - s.nx * s.w * 0.82, py = s.y - s.ny * s.w * 0.82;
      if (i === 2) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `hsl(${hue} 60% 18% / 0.55)`;
    ctx.lineWidth = len * 0.02;
    ctx.stroke();
    // Speckled flank spots, denser toward the tail.
    for (let i = 0; i < 46; i++) {
      const idx = 5 + ((i * 13) % (N - 12));
      const s = spine[idx];
      const off = (((i * 29) % 10) / 10 - 0.5) * s.w * 1.15;
      ctx.beginPath();
      ctx.arc(s.x + s.nx * off, s.y + s.ny * off, 3 + (i % 4) * 1.6, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.35)' : `hsl(${hue} 70% 24% / 0.4)`;
      ctx.fill();
    }
    // Dark saddle bands.
    ctx.fillStyle = `hsl(${hue} 65% 22% / 0.35)`;
    for (const idx of [12, 19, 26]) {
      const s = spine[idx];
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(Math.atan2(s.ny, s.nx) + Math.PI / 2);
      ctx.fillRect(-len * 0.022, -s.w, len * 0.044, s.w * 1.9);
      ctx.restore();
    }
    ctx.restore();
  }

  // Pectoral fin, amber, mid-body.
  const pf = spine[31];
  ctx.beginPath();
  ctx.moveTo(pf.x, pf.y + pf.w * 0.25);
  ctx.quadraticCurveTo(pf.x - len * 0.10, pf.y + pf.w * 0.95, pf.x - len * 0.16, pf.y + pf.w * 1.25 + Math.sin(t * 9) * 8);
  ctx.quadraticCurveTo(pf.x - len * 0.04, pf.y + pf.w * 0.9, pf.x + len * 0.02, pf.y + pf.w * 0.45);
  ctx.closePath();
  ctx.fillStyle = silhouette ? '#0d2242' : 'hsl(38 92% 56% / 0.92)';
  ctx.fill();

  if (!silhouette) {
    // Gill curve.
    const g = spine[36];
    ctx.beginPath();
    ctx.arc(g.x - len * 0.01, g.y, g.w * 0.98, -1.15, 1.15);
    ctx.strokeStyle = `hsl(${hue} 60% 20% / 0.65)`;
    ctx.lineWidth = 6;
    ctx.stroke();
    // Eye: big, readable, amber iris.
    const e = spine[39];
    const ex = e.x + e.nx * e.w * 0.34, ey = e.y + e.ny * e.w * 0.34;
    const er = Math.max(11, len * 0.026);
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fillStyle = '#fff7e6'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + er * 0.18, ey, er * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = 'hsl(36 95% 50%)'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + er * 0.24, ey, er * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#10131f'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex - er * 0.25, ey - er * 0.35, er * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    // Open mouth at the head tip, where the line ties on.
    const m = spine[N];
    ctx.beginPath();
    ctx.ellipse(m.x - len * 0.012, m.y + len * 0.012, len * 0.030, len * 0.020, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#5e1f2e';
    ctx.fill();
    ctx.strokeStyle = `hsl(${hue} 70% 26%)`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
  return fishMouthPoint(cx, cy, len, bend, angle);
}

export function drawSplash(ctx, x, y, scale, t, seed) {
  ctx.save();
  ctx.translate(x, y);
  // Expanding ripple rings.
  for (let i = 0; i < 3; i++) {
    const phase = ((t * 0.7 + i / 3 + seed) % 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, (40 + phase * 190) * scale, (10 + phase * 42) * scale, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(210,235,255,${0.75 * (1 - phase)})`;
    ctx.lineWidth = 5 * scale;
    ctx.stroke();
  }
  // Crown of droplets.
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI - Math.PI;
    const speed = 0.7 + ((i * 37) % 10) / 14;
    const lift = Math.abs(Math.sin(t * 3.2 + i * 1.7)) * 90 * speed;
    const dx = Math.cos(a) * 150 * scale * speed;
    const dy = -lift * scale;
    ctx.beginPath();
    ctx.arc(dx, dy, (3 + (i % 4)) * scale, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225,244,255,0.92)';
    ctx.fill();
  }
  ctx.restore();
}

export function drawCrateFish(ctx, x, y, len, hue, flip) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, len / 2, len * 0.17, 0, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(0, -len * 0.17, 0, len * 0.17);
  g.addColorStop(0, `hsl(${hue} 70% 42%)`);
  g.addColorStop(1, '#dfeaf5');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.lineTo(-len * 0.72, -len * 0.20);
  ctx.lineTo(-len * 0.66, 0);
  ctx.lineTo(-len * 0.72, len * 0.20);
  ctx.closePath();
  ctx.fillStyle = `hsl(${hue} 75% 52%)`;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(len * 0.34, -len * 0.04, len * 0.045, 0, Math.PI * 2);
  ctx.fillStyle = '#10131f';
  ctx.fill();
  ctx.restore();
}
