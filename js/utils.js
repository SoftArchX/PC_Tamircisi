/* utils.js : küçük yardımcılar */
'use strict';

G.clamp = (v, a, b) => (v < a ? a : (v > b ? b : v));
G.lerp = (a, b, t) => a + (b - a) * t;
G.rand = (a, b) => a + Math.random() * (b - a);
G.randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
G.pick = a => a[Math.floor(Math.random() * a.length)];
G.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
G.ease = t => 1 - Math.pow(1 - t, 3);
G.inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
G.overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/* deterministik "rastgele" — karo çeşitliliği için */
G.hash = function (x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

G.canvas = function (w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  return { c: c, x: x };
};

/* renk açma / koyulaştırma  (#rrggbb, amt: -1..1) */
G.shade = function (hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

G.fmtTime = function (min) {
  const h = Math.floor(min / 60) % 24, m = Math.floor(min % 60);
  return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
};

/* canvas yazı yardımcıları --------------------------------------------- */
G.wrap = function (ctx, text, maxW) {
  const words = String(text).split(' '), lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
};

G.text = function (ctx, str, x, y, o) {
  o = o || {};
  ctx.font = (o.size || 12) + 'px ' + (o.font || G.FONT);
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'top';
  if (o.shadow !== false) { ctx.fillStyle = o.shadowColor || 'rgba(0,0,0,.65)'; ctx.fillText(str, Math.round(x) + 1, Math.round(y) + 1); }
  ctx.fillStyle = o.color || G.C.cream;
  ctx.fillText(str, Math.round(x), Math.round(y));
};

/* piksel daire (kenar yumuşatmasız) */
G.disc = function (ctx, cx, cy, rad, color) {
  ctx.fillStyle = color;
  for (let dy = -rad; dy <= rad; dy++) {
    const half = Math.floor(Math.sqrt(rad * rad - dy * dy + 0.25));
    ctx.fillRect(Math.round(cx) - half, Math.round(cy) + dy, half * 2 + 1, 1);
  }
};

/* köşeleri kırpılmış piksel dikdörtgen */
G.pbox = function (ctx, x, y, w, h, fill, edge) {
  x = Math.round(x); y = Math.round(y);
  if (edge) { ctx.fillStyle = edge; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2); }
  ctx.fillStyle = fill; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  if (!edge) { ctx.fillRect(x, y + 1, w, h - 2); }
};

G.noop = function () {};
