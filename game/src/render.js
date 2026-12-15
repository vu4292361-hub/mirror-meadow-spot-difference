// All art is drawn in code on canvas: layered sky, hills or water,
// then each placed object as a small hand-drawn sprite. The two
// panels share this painter, so the only visual differences are
// the mutated objects themselves.
import { PANEL_W, PANEL_H } from './config.js';
import { makeRng } from './random.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

export function drawBackdrop(ctx, level, seed) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, level.sky[0]); sky.addColorStop(1, level.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  const rng = makeRng(seed * 31 + 7);
  if (level.night) {
    for (let i = 0; i < 90; i++) {
      const x = rng() * PANEL_W, y = rng() * 210, r = rng() * 1.6 + 0.4;
      circle(ctx, x, y, r, `rgba(255,255,240,${0.35 + rng() * 0.6})`);
    }
  } else {
    circle(ctx, 486, 58, 30, '#fff3b0');
    circle(ctx, 486, 58, 40, 'rgba(255,243,176,0.35)');
  }

  // Far ridge, near ridge, ground / water.
  ctx.fillStyle = level.far;
  ctx.beginPath(); ctx.moveTo(0, 238);
  for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 218 + Math.sin(x / 71 + seed) * 18);
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath(); ctx.fill();

  ctx.fillStyle = level.near;
  ctx.beginPath(); ctx.moveTo(0, 282);
  for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 266 + Math.cos(x / 57 + seed * 2) * 13);
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath(); ctx.fill();

  ctx.fillStyle = level.ground;
  ctx.fillRect(0, 330, PANEL_W, PANEL_H - 330);
  if (level.water) {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = rng() * PANEL_W, y = 292 + rng() * 116, w = 14 + rng() * 30;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y); ctx.stroke();
    }
  } else {
    for (let i = 0; i < 70; i++) {
      const x = rng() * PANEL_W, y = 300 + rng() * 112;
      ctx.strokeStyle = level.night ? 'rgba(160,180,255,0.25)' : 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 7); ctx.stroke();
    }
  }
}

// Each painter draws around (0,0) at unit scale; variant 0..2 is a
// visible detail (petal count, stripe, window light…) so a variant
// mutation is fair to spot.
const PAINTERS = {
  tree(ctx, o) {
    ctx.fillStyle = '#7a4a2b'; ctx.fillRect(-3, 6, 6, 20);
    circle(ctx, 0, -8, 19, o.color); circle(ctx, -14, 2, 13, o.color);
    circle(ctx, 14, 2, 13, o.color);
    for (let i = 0; i <= o.variant + 1; i++) {
      const a = i * 2.1 + o.seed % 3;
      circle(ctx, Math.cos(a) * 12, -6 + Math.sin(a) * 10, 3.2, o.color2);
    }
  },
  pine(ctx, o) {
    ctx.fillStyle = '#6b4226'; ctx.fillRect(-3, 12, 6, 14);
    tri(ctx, 0, -34, -17, -4, 17, -4, o.color);
    tri(ctx, 0, -20, -20, 8, 20, 8, o.color);
    tri(ctx, 0, -6, -23, 20, 23, 20, o.color);
    if (o.variant > 0) circle(ctx, 0, -34, 4, o.color2);
    if (o.variant > 1) { circle(ctx, -10, 4, 3, o.color2); circle(ctx, 10, 4, 3, o.color2); }
  },
  flower(ctx, o) {
    ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(3, 6, 0, -4); ctx.stroke();
    const petals = 5 + o.variant;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 10, -12 + Math.sin(a) * 10, 7, o.color);
    }
    circle(ctx, 0, -12, 6, o.color2);
  },
  sunflower(ctx, o) {
    ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -6); ctx.stroke();
    for (let i = 0; i < 10 + o.variant * 2; i++) {
      const a = (i / (10 + o.variant * 2)) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 14, -16 + Math.sin(a) * 14, 6, o.color);
    }
    circle(ctx, 0, -16, 9, '#7a4a2b');
  },
  mushroom(ctx, o) {
    ctx.fillStyle = '#fff4e0'; rr(ctx, -6, 0, 12, 18, 5); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 2, 20, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.color; ctx.fill();
    for (let i = 0; i <= o.variant + 1; i++) {
      circle(ctx, -11 + i * 8, -9 - (i % 2) * 5, 3.4, '#ffffff');
    }
  },
  house(ctx, o) {
    ctx.fillStyle = o.color2; rr(ctx, -20, -6, 40, 30, 3); ctx.fill();
    tri(ctx, -26, -6, 0, -28, 26, -6, o.color);
    ctx.fillStyle = '#5c3a21'; rr(ctx, -6, 6, 12, 18, 2); ctx.fill();
    ctx.fillStyle = o.variant === 1 ? '#ffe066' : '#cfe8ff';
    rr(ctx, -16, 0, 8, 8, 1); ctx.fill(); rr(ctx, 9, 0, 8, 8, 1); ctx.fill();
    if (o.variant === 2) { ctx.fillStyle = '#8a8a8a'; ctx.fillRect(12, -26, 7, 14); }
  },
  window(ctx, o) {
    ctx.fillStyle = o.color2; rr(ctx, -16, -20, 32, 40, 4); ctx.fill();
    ctx.fillStyle = o.variant === 0 ? '#ffe066' : '#bfe3ff';
    rr(ctx, -11, -15, 22, 30, 2); ctx.fill();
    ctx.strokeStyle = o.color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 15);
    ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke();
    if (o.variant === 2) { circle(ctx, 0, 22, 5, o.color); }
  },
  cloud(ctx, o) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    circle(ctx, -16, 4, 13, ctx.fillStyle); circle(ctx, 0, -4, 17, ctx.fillStyle);
    circle(ctx, 17, 4, 12, ctx.fillStyle);
    ctx.fillRect(-24, 2, 48, 12);
    if (o.variant === 2) { ctx.strokeStyle = o.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-8, 18); ctx.lineTo(-12, 28);
      ctx.moveTo(6, 18); ctx.lineTo(2, 28); ctx.stroke(); }
    if (o.variant === 1) circle(ctx, 0, 0, 5, o.color);
  },
  kite(ctx, o) {
    tri(ctx, 0, -22, 16, 0, 0, 24, o.color);
    tri(ctx, 0, -22, -16, 0, 0, 24, o.color2);
    ctx.strokeStyle = 'rgba(60,60,60,0.7)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 24);
    ctx.quadraticCurveTo(10, 38, 2, 52); ctx.stroke();
    for (let i = 0; i <= o.variant; i++) circle(ctx, 6 - i * 2, 34 + i * 8, 3, o.color);
  },
  butterfly(ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.ellipse(-11, -6, 12, 8, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -6, 12, 8, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = o.color2;
    ctx.beginPath(); ctx.ellipse(-9, 7, 9, 6, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, 7, 9, 6, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#333'; rr(ctx, -2, -12, 4, 24, 2); ctx.fill();
    if (o.variant > 0) { circle(ctx, -11, -6, 3, '#fff'); circle(ctx, 11, -6, 3, '#fff'); }
  },
  boat(ctx, o) {
    tri(ctx, 0, -30, 0, 2, 20, 2, o.color2);
    tri(ctx, -3, -24, -3, 2, -17, 2, '#ffffff');
    ctx.beginPath(); ctx.moveTo(-24, 6); ctx.lineTo(24, 6);
    ctx.lineTo(16, 20); ctx.lineTo(-16, 20); ctx.closePath();
    ctx.fillStyle = o.color; ctx.fill();
    ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(0, 8); ctx.stroke();
    if (o.variant === 2) tri(ctx, 0, -32, 12, -27, 0, -22, o.color);
    if (o.variant === 1) circle(ctx, 0, 13, 4, '#ffffff');
  },
  buoy(ctx, o) {
    tri(ctx, 0, -18, -12, 14, 12, 14, o.color);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-8, -2, 16, 7);
    circle(ctx, 0, -20, 5, o.variant === 1 ? '#ffe066' : o.color2);
  },
  gull(ctx, o) {
    ctx.strokeStyle = o.color; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(-9, -11, 0, -1);
    ctx.quadraticCurveTo(9, -11, 20, 0); ctx.stroke();
    if (o.variant === 2) {
      ctx.beginPath(); ctx.moveTo(-12, 12);
      ctx.quadraticCurveTo(-5, 4, 2, 12);
      ctx.quadraticCurveTo(9, 4, 16, 12); ctx.stroke();
    }
  },
  lighthouse(ctx, o) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-11, 34); ctx.lineTo(-7, -26);
    ctx.lineTo(7, -26); ctx.lineTo(11, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.color;
    ctx.fillRect(-9.4, -8, 18.8, 10); ctx.fillRect(-10.6, 14, 21.2, 10);
    circle(ctx, 0, -32, 8, o.variant === 1 ? '#ffe066' : o.color2);
    tri(ctx, -10, -36, 0, -48, 10, -36, o.color);
  },
  fish(ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, -18, 0, -30, -10, -30, 10, o.color2);
    circle(ctx, 11, -3, 3, '#ffffff'); circle(ctx, 11, -3, 1.6, '#222');
    if (o.variant > 0) {
      ctx.strokeStyle = o.color2; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(2, 9); ctx.stroke();
    }
    if (o.variant > 1) { circle(ctx, 24, -14, 3.4, 'rgba(255,255,255,0.8)');
      circle(ctx, 30, -22, 2.4, 'rgba(255,255,255,0.8)'); }
  },
  flag(ctx, o) {
    ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -26);
    ctx.quadraticCurveTo(14, -22, 26, -26 + o.variant * 3);
    ctx.quadraticCurveTo(14, -15, 0, -12); ctx.closePath();
    ctx.fillStyle = o.color; ctx.fill();
    circle(ctx, 9, -19, 3.4, o.color2);
  },
  lantern(ctx, o) {
    ctx.strokeStyle = 'rgba(40,30,20,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -16); ctx.stroke();
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    glow.addColorStop(0, 'rgba(255,210,110,0.55)');
    glow.addColorStop(1, 'rgba(255,210,110,0)');
    circle(ctx, 0, 0, 34, glow);
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.6;
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(dx) + 3, 18, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-7, -21, 14, 5); ctx.fillRect(-7, 16, 14, 5);
    if (o.variant === 2) { ctx.strokeStyle = o.color2; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, 21); ctx.lineTo(0, 32); ctx.stroke();
      circle(ctx, 0, 34, 3.4, o.color2); }
  },
  stall(ctx, o) {
    ctx.fillStyle = o.color2; rr(ctx, -24, 2, 48, 24, 3); ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : o.color;
      ctx.beginPath(); ctx.moveTo(-28 + i * 14, -16);
      ctx.lineTo(-14 + i * 14, -16); ctx.lineTo(-17 + i * 14, 2);
      ctx.lineTo(-25 + i * 14, 2); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i <= o.variant + 1; i++) circle(ctx, -14 + i * 10, 14, 4.6, o.color);
  },
  cat(ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.ellipse(0, 12, 16, 11, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 12, -2, 11, o.color);
    tri(ctx, 4, -9, 6, -20, 12, -11, o.color);
    tri(ctx, 14, -11, 20, -20, 21, -8, o.color);
    ctx.strokeStyle = o.color; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, 14);
    ctx.quadraticCurveTo(-26, 6, -22, -8 - o.variant * 4); ctx.stroke();
    circle(ctx, 15, -4, 1.8, '#222'); circle(ctx, 20, 1, 1.6, o.color2);
    if (o.variant === 1) { ctx.strokeStyle = o.color2; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-4, 3); ctx.lineTo(-4, 20); ctx.stroke(); }
  },
  star(ctx, o) {
    ctx.beginPath();
    const points = 5 + (o.variant === 2 ? 1 : 0);
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? 7 : 17, a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill();
    circle(ctx, 0, 0, 3.4, o.color2);
  },
  moon(ctx, o) {
    circle(ctx, 0, 0, 19, o.color);
    circle(ctx, 9, -6, 16, o.variant === 1 ? 'rgba(20,27,61,0.92)' : 'rgba(29,36,71,0.92)');
    if (o.variant === 2) circle(ctx, -24, 14, 4, o.color2);
  },
  teapot(ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.ellipse(0, 4, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, 16, -2, 30, -12, 20, 8, o.color);
    ctx.strokeStyle = o.color; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-19, 2, 9, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    circle(ctx, 0, -13, 5, o.color2);
    if (o.variant > 0) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(28, -16);
      ctx.quadraticCurveTo(34, -24, 28, -32); ctx.stroke(); }
  },
  umbrella(ctx, o) {
    ctx.beginPath(); ctx.arc(0, 2, 26, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.color; ctx.fill();
    ctx.fillStyle = o.color2;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.arc(0, 2, 26, -Math.PI / 2, -Math.PI / 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#444'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 24);
    ctx.quadraticCurveTo(0, 32, 9, 30); ctx.stroke();
    if (o.variant === 2) circle(ctx, 0, -29, 4, o.color2);
  },
  bicycle(ctx, o) {
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
    circle(ctx, -16, 14, 11); ctx.stroke();
    circle(ctx, 17, 14, 11); ctx.stroke();
    ctx.strokeStyle = o.color; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(-2, -6);
    ctx.lineTo(14, -6); ctx.lineTo(17, 14); ctx.lineTo(0, 14);
    ctx.lineTo(-2, -6); ctx.stroke();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(17, -14);
    ctx.moveTo(-2, -6); ctx.lineTo(-5, -13); ctx.stroke();
    if (o.variant === 2) { ctx.fillStyle = o.color2; rr(ctx, 12, -14, 13, 10, 2); ctx.fill(); }
  },
  snowman(ctx, o) {
    circle(ctx, 0, 16, 16, '#ffffff'); circle(ctx, 0, -4, 12, '#ffffff');
    circle(ctx, 0, -20, 9, '#ffffff');
    tri(ctx, 2, -20, 16, -17, 2, -15, '#f76b15');
    circle(ctx, -3, -23, 1.7, '#222'); circle(ctx, 4, -23, 1.7, '#222');
    ctx.strokeStyle = o.color; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-8, -12); ctx.lineTo(9, -12); ctx.stroke();
    for (let i = 0; i <= o.variant; i++) circle(ctx, 0, -2 + i * 9, 2.2, o.color2);
  },
  telescope(ctx, o) {
    ctx.save(); ctx.rotate(-0.5);
    ctx.fillStyle = o.color; rr(ctx, -8, -34, 16, 44, 6); ctx.fill();
    ctx.fillStyle = o.color2; rr(ctx, -10, -40, 20, 10, 4); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#3a3f5e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-16, 34);
    ctx.moveTo(0, 8); ctx.lineTo(16, 34); ctx.moveTo(0, 8); ctx.lineTo(0, 34); ctx.stroke();
    if (o.variant === 2) circle(ctx, 24, -30, 4, o.color2);
  },
};

export function drawObject(ctx, o) {
  const painter = PAINTERS[o.type] || PAINTERS.star;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.flip * o.s, o.s);
  // Soft contact shadow grounds every sprite.
  ctx.fillStyle = 'rgba(20,30,40,0.16)';
  ctx.beginPath(); ctx.ellipse(0, 26, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  painter(ctx, o);
  ctx.restore();
}

export function drawPanel(ctx, scene, side) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  drawBackdrop(ctx, scene.level, scene.seed + scene.levelIndex * 13);
  const objects = side === 'left' ? scene.left : scene.right;
  for (const o of objects) drawObject(ctx, o);
}

// Found markers ring both panels; a hint pulses one ring; a wrong
// click flashes an X. `now` drives the pulse so screenshots can
// freeze a chosen frame.
export function drawMarkers(ctx, game, now = 0) {
  for (const d of game.scene.diffs) {
    if (!d.found) continue;
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 + 3, 0, Math.PI * 2); ctx.stroke();
    const bx = d.x + d.r * 0.62, by = d.y - d.r * 0.62;
    circle(ctx, bx, by, 10, '#22c55e');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 4.5, by); ctx.lineTo(bx - 1, by + 3.6);
    ctx.lineTo(bx + 5, by - 3.6); ctx.stroke();
  }
  if (game.hintDiffId != null && now < game.hintUntil) {
    const d = game.scene.diffs[game.hintDiffId];
    if (d && !d.found) {
      const pulse = 1 + Math.sin(now / 160) * 0.14;
      ctx.strokeStyle = '#ffb224'; ctx.lineWidth = 4.5;
      ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 1.25 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (game.wrongFlash && now - game.wrongFlash.at < 450) {
    const { x, y } = game.wrongFlash;
    ctx.strokeStyle = '#e5484d'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11);
    ctx.stroke();
  }
  if (game.cursor) {
    const { x, y } = game.cursor;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#7c4dff';
    ctx.beginPath();
    ctx.moveTo(x - 21, y); ctx.lineTo(x - 9, y); ctx.moveTo(x + 9, y); ctx.lineTo(x + 21, y);
    ctx.moveTo(x, y - 21); ctx.lineTo(x, y - 9); ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 21);
    ctx.stroke();
  }
}
