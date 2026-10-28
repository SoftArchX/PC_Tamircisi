/* tools.js : tezgah aletlerinin piksel çizimleri (araç çubuğu simgesi + imleç) */
'use strict';

G.tools = (function () {
  const T = {};
  let cx = null;
  const r = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };

  T.list = [
    { id: 'el',        name: 'El',            key: '1' },
    { id: 'tornavida', name: 'Tornavida',     key: '2' },
    { id: 'bez',       name: 'Temiz Bez',     key: '3' },
    { id: 'firca',     name: 'Fırça',         key: '4' },
    { id: 'macun',     name: 'Termal Macun',  key: '5' },
    { id: 'sivi',      name: 'Sıvı Metal',    key: '6' },
    { id: 'lehim',     name: 'Havya + Lehim', key: '7' },
    { id: 'multi',     name: 'Multimetre',    key: '8' }
  ];
  T.byId = {};
  T.list.forEach(t => { T.byId[t.id] = t; });

  /* imleç ucunun 24x24 kutudaki konumu */
  T.tip = {
    el: [12, 5], tornavida: [12, 22], bez: [12, 12], firca: [12, 22],
    macun: [12, 23], sivi: [12, 23], lehim: [12, 22], multi: [12, 22]
  };

  /* o: {t: zaman, act: bool (kullanılıyor), heat: 0..1} */
  const ART = {
    el: function (o) {
      const g = o.act;
      r('#e8b083', 7, g ? 9 : 8, 10, 9); r('#f0c090', 8, g ? 10 : 9, 8, 3);
      const fy = g ? 6 : 3;
      r('#e8b083', 7, fy, 2, 6); r('#e8b083', 10, fy - 1, 2, 7); r('#e8b083', 13, fy, 2, 6); r('#e8b083', 16, fy + 2, 2, 5);
      r('#f0c090', 7, fy, 1, 5); r('#f0c090', 10, fy - 1, 1, 6); r('#f0c090', 13, fy, 1, 5);
      r('#e8b083', 4, 11, 4, 3); r('#c99a6c', 7, 17, 10, 2);
      r('#4a4560', 8, 19, 8, 3);
    },
    tornavida: function (o) {
      const w = o.act ? (Math.floor((o.t || 0) * 14) % 2) : 0;
      r('#c94f4f', 9, 1, 7, 9); r('#e06a6a', 9, 1, 2, 9); r('#8a2f2f', 14, 1, 2, 9);
      r('#1c1424', 9 + w, 3, 7, 1); r('#1c1424', 9 - w + 1, 6, 6, 1);
      r('#8a2f2f', 10, 9, 5, 2);
      r('#c9ccd6', 11, 11, 3, 9); r('#eef0f8', 11, 11, 1, 9);
      r('#9096a6', 10, 19, 5, 2); r('#5d6273', 11, 21, 3, 1);
    },
    bez: function (o) {
      const s = o.act ? Math.floor((o.t || 0) * 12) % 2 : 0;
      r('#e8eef8', 5 + s, 6, 14, 12); r('#c7d4ea', 5 + s, 14, 14, 4); r('#ffffff', 5 + s, 6, 14, 2);
      r('#a9bbd8', 8 + s, 9, 1, 8); r('#a9bbd8', 13 + s, 8, 1, 9);
      r('#8aa0c4', 5 + s, 17, 14, 1);
    },
    firca: function (o) {
      const s = o.act ? (Math.floor((o.t || 0) * 16) % 2 ? 1 : -1) : 0;
      r('#a06b3f', 10, 1, 4, 10); r('#c88a56', 10, 1, 1, 10);
      r('#9096a6', 9, 11, 6, 4); r('#c9ccd6', 9, 11, 6, 1);
      r('#e8d28a', 7 + s, 15, 10, 6); r('#c9b26a', 7 + s, 19, 10, 2);
      for (let i = 0; i < 5; i++) r('#f5e6a8', 8 + s + i * 2, 20, 1, 2);
    },
    macun: function (o) {
      r('#e8eef8', 8, 1, 8, 4); r('#ffffff', 8, 1, 8, 1);
      r('#4cc9f0', 8, 5, 8, 11); r('#2a8aa8', 8, 14, 8, 2); r('#8adcf6', 9, 5, 2, 9);
      r('#ffffff', 10, 8, 4, 1); r('#ffffff', 10, 10, 3, 1);
      r('#9096a6', 10, 16, 4, 3); r('#c9ccd6', 11, 19, 2, 4);
      if (o.act) r('#f3f3f8', 11, 22, 2, 2);
    },
    sivi: function (o) {
      r('#c9ccd6', 6, 1, 12, 2); r('#9096a6', 11, 3, 2, 3);
      r('#dfe9f5', 9, 6, 6, 11); r('#f7fbff', 9, 6, 1, 11); r('#9fb8d4', 14, 6, 1, 11);
      r('#c8d4e6', 10, 9, 4, 7); r('#eef4fb', 10, 9, 1, 7);
      r('#5d6273', 7, 17, 10, 2); r('#c9ccd6', 11, 19, 2, 5);
      if (o.act) r('#e8f0ff', 11, 23, 2, 1);
    },
    lehim: function (o) {
      const h = o.heat || 0;
      r('#2a2a3a', 9, 1, 6, 9); r('#ffb703', 9, 5, 6, 2); r('#4a4a5c', 9, 1, 1, 9);
      r('#9096a6', 10, 10, 4, 8);
      r('#c9ccd6', 11, 17, 2, 4);
      r(h > 0.6 ? '#ff5a3a' : (h > 0.25 ? '#ff9a4a' : '#d98a4e'), 11, 20, 2, 3);
      if (h > 0.4) r('rgba(255,120,60,.35)', 9, 19, 6, 5);
      if (o.act && Math.floor((o.t || 0) * 10) % 2) { r('rgba(255,255,255,.5)', 8, 16, 1, 3); r('rgba(255,255,255,.5)', 15, 14, 1, 3); }
    },
    multi: function (o) {
      r('#c94f4f', 9, 1, 6, 9); r('#e06a6a', 9, 1, 2, 9); r('#8a2f2f', 13, 1, 2, 9);
      r('#1c1424', 10, 3, 4, 1);
      r('#2a2a3a', 10, 10, 4, 4); r('#c9ccd6', 11, 14, 2, 6); r('#eef0f8', 11, 14, 1, 6);
      r('#9096a6', 11, 20, 2, 2);
      if (o.act) r('#8ac926', 11, 22, 2, 1);
    }
  };

  /* (x, y) = kutunun sol üst köşesi, s = ölçek */
  T.draw = function (ctx, id, x, y, s, o) {
    if (!ART[id]) return;
    o = o || {};
    cx = ctx;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (s && s !== 1) ctx.scale(s, s);
    ART[id](o);
    ctx.restore();
  };

  /* imleç: ucu (px, py) noktasında olacak şekilde çizer */
  T.drawCursor = function (ctx, id, px, py, o) {
    const tip = T.tip[id] || [12, 12];
    T.draw(ctx, id, px - tip[0], py - tip[1], 1, o);
  };

  return T;
})();
