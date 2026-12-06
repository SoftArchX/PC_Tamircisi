/* maps.js : sahneler — Sokak (Çarşı), Tamir Dükkanı, Mobilyacı, Toptancı.
   Zemin karoları + prop'lar + kapılar + NPC'ler kodla üretilir. */
'use strict';

G.scenes = {};

(function () {
  const T = G.T;
  const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
  const fill = (g, x1, y1, x2, y2, ch) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = ch; };
  const P = (kind, x, y, o) => G.props.make(kind, x, y, o);

  /* ------------------------------------------------------- iç mekân tabanı --- */
  function interior(id, name, floor, theme) {
    const w = 30, h = 17, g = grid(w, h, floor);
    fill(g, 0, 0, w - 1, 0, 'X'); fill(g, 0, 1, w - 1, 2, 'W');
    fill(g, 0, 0, 0, h - 1, 'X'); fill(g, w - 1, 0, w - 1, h - 1, 'X'); fill(g, 0, h - 1, w - 1, h - 1, 'X');
    fill(g, 14, h - 1, 15, h - 1, 'd');
    return {
      id: id, name: name, w: w, h: h, ground: g, theme: theme, props: [], doors: [], npcs: [], interior: true,
      interact: [], spawn: { x: 14 * T + 8, y: 13 * T }
    };
  }

  /* ================================================================= SOKAK == */
  function buildStreet() {
    const w = 56, h = 32, g = grid(w, h, 'g');
    fill(g, 0, 0, w - 1, 1, 'h'); fill(g, 0, h - 2, w - 1, h - 1, 'h'); fill(g, 0, 0, 1, h - 1, 'h'); fill(g, w - 2, 0, w - 1, h - 1, 'h');
    fill(g, 2, 10, w - 3, 12, 'c'); fill(g, 2, 12, w - 3, 12, 'b');
    fill(g, 2, 13, w - 3, 16, 'a'); fill(g, 2, 15, w - 3, 15, 'l');
    fill(g, 2, 17, w - 3, 18, 'c');
    // meydan + patikalar
    fill(g, 24, 20, 31, 25, 'c');
    fill(g, 27, 19, 28, 19, 'p'); fill(g, 27, 26, 28, 29, 'p');
    fill(g, 4, 22, 23, 23, 'p'); fill(g, 32, 22, 39, 23, 'p');
    // gölet
    fill(g, 42, 20, 50, 27, 'v');

    const sc = { id: 'street', name: 'Çarşı', w: w, h: h, ground: g, theme: {}, props: [], doors: [], npcs: [], interior: false, interact: [], spawn: { x: 27 * T + 8, y: 11 * T } };

    const B = (bx, opt) => { const b = G.props.makeBuilding(bx * T, 4 * T, opt); sc.props.push(b); return b; };
    const fir = B(2, { wt: 8, ht: 6, wall: '#e8c98f', roof: '#b5533c', trim: '#f6ecd0', doorX: 3, awn: ['#d9534f', '#f3e7c8'], sign: 'FIRIN', signBg: '#8a5a34', signFg: '#f6ecd0' });
    const mob = B(11, { wt: 10, ht: 6, wall: '#2c5fa8', roof: '#1f4785', trim: '#e6efff', flat: true, doorX: 4, sign: 'MOBİLYA DÜNYASI', signBg: '#ffd447', signFg: '#1a2a4a' });
    const shp = B(22, { wt: 12, ht: 6, wall: '#3d7096', roof: '#5b3a4f', trim: '#d8ecf7', doorX: 5, sign: 'PC TAMİRCİSİ', signBg: '#ffb703', signFg: '#20242e' });
    const top = B(35, { wt: 10, ht: 6, wall: '#6d4f8f', roof: '#3a2a52', trim: '#e6dcf5', flat: true, doorX: 4, sign: 'TOPTANCI', signBg: '#5cc8c1', signFg: '#0d0e1a' });
    const bak = B(46, { wt: 8, ht: 6, wall: '#e0d8c4', roof: '#7a3f34', trim: '#ffffff', doorX: 3, awn: ['#3a7a4a', '#f3e7c8'], sign: 'BAKKAL', signBg: '#3a7a4a', signFg: '#f3e7c8' });

    // kapılar
    const door = (b, to, dest, dir) => sc.doors.push({ x: b.door.x, y: b.door.y, w: b.door.w, h: b.door.h, to: to, tx: dest[0], ty: dest[1], dir: dir });
    door(mob, 'mobilyaci', [14 * T + 8, 13 * T], 'up');
    door(shp, 'shop', [14 * T + 8, 13 * T], 'up');
    door(top, 'toptanci', [14 * T + 8, 13 * T], 'up');
    // kilitli kapılar
    [[fir, 'firin', 'Fırın'], [bak, 'bakkal', 'Bakkal']].forEach(a => {
      const b = a[0];
      sc.interact.push({ x: b.door.x + 16, y: b.door.y + 4, r: 22, label: a[2] + "'a gir", shop: a[1], who: a[2].toUpperCase() });
    });
    sc.exits = { shop: [shp.door.x + 8, 11 * T + 2], mobilyaci: [mob.door.x + 8, 11 * T + 2], toptanci: [top.door.x + 8, 11 * T + 2] };

    // arka plan ağaçları / çalılar (binalar arası boşluklar)
    [[10, 6], [21, 5], [34, 6], [45, 5], [1, 5], [53, 5]].forEach(a => sc.props.push(P('tree', a[0] * T - 8 + 8, a[1] * T - 20)));
    for (let x = 3; x < 53; x += 2) if (G.hash(x, 7) > 0.35) sc.props.push(P('tree', x * T - 8, 2 * T - 30));
    // sokak lambaları
    [[10, 10], [21, 10], [34, 10], [45, 10], [17, 18], [39, 18], [5, 18], [51, 18]].forEach(a => sc.props.push(P('lamp', a[0] * T + 3, a[1] * T - 12 + (a[1] === 18 ? 6 : 0))));
    // park cami
    sc.props.push(P('fountain', 26 * T, 21 * T + 4));
    [[4, 19], [16, 19], [33, 19], [6, 27]].forEach(a => sc.props.push(P('bench', a[0] * T, a[1] * T + 4)));
    [[3, 21], [9, 20], [14, 26], [20, 21], [22, 27], [35, 21], [37, 27], [12, 28], [30, 28], [52, 22], [41, 29]].forEach(a => sc.props.push(P('tree', a[0] * T - 8, a[1] * T - 26)));
    [[6, 24], [18, 24], [33, 24], [4, 28], [48, 29], [40, 19]].forEach(a => sc.props.push(P('bush', a[0] * T, a[1] * T)));
    [[8, 26], [15, 21], [36, 25], [43, 19], [46, 28]].forEach(a => sc.props.push(P('flowers', a[0] * T, a[1] * T + 4, { cols: G.hash(a[0], a[1]) > 0.5 ? ['#ff9db5', '#fff3b0', '#ffffff'] : ['#ffb35c', '#ff6a6a', '#fff3b0'] })));
    // çay ocağı, arabalar, çöp kutuları
    sc.props.push(P('stand', 8 * T, 19 * T + 6));
    sc.props.push(P('car', 7 * T, 13 * T + 4, { color: '#c94f4f' }));
    sc.props.push(P('car', 35 * T, 13 * T + 4, { color: '#4f8fc9' }));
    sc.props.push(P('car', 47 * T, 13 * T + 4, { color: '#d8b04a' }));
    [[13, 11], [30, 11], [43, 11]].forEach(a => sc.props.push(P('trash', a[0] * T, a[1] * T)));
    sc.props.push(P('signpost', 24 * T + 4, 11 * T - 6, { text: 'ÇARŞI' }));
    // çitler gölet çevresi
    for (let x = 41; x <= 51; x++) sc.props.push(P('fence', x * T, 28 * T - 4));

    // NPC'ler
    sc.npcs.push({ id: 'tahsin', name: 'Tahsin Amca', x: 10 * T + 6, y: 20 * T + 8, dir: 'left', pal: { shirt: '#8a7a5a', pants: '#3a3a44', hair: '#c9c9c9', skin: '#e0b088' }, opt: { cap: '#5a4a3a', beard: true },
      lines: [['Buyur evladım, bir çay demledim, iç de hava at.', 'Burada bilgisayar tamircisi mi? Eskiden radyo tamir ederlerdi, şimdi bunlar.'], ['Cihazın içi tozlanınca ısınır, tıpkı bizim samovar gibi.', 'Fırçayı yumuşak tut, oğlum.'], ['Gelen müşteriyi iyi ağırla, çay ikram etmeyi de unutma.']] });
    sc.npcs.push({ id: 'recep', name: 'Recep Abi', x: 31 * T + 4, y: 23 * T, dir: 'left', pal: { shirt: '#f3e7c8', pants: '#5a3a28', hair: '#2a1c12', skin: '#e6b98e' }, opt: { cap: '#f3e7c8', apron: '#d9534f' },
      lines: [['Dondurma erimeden yenir usta, iş de bekletilmeden yapılır!', 'Dondurmayı mı yoksa parayı mı tercih edersin? Ben ikisini de severim.'], ['Sen dükkanı işletiyorsun, biliyorum. Bir gün laptopumu da getireceğim.']] });
    sc.npcs.push({ id: 'emre', name: 'Emre', x: 20 * T, y: 22 * T, dir: 'down', wander: true, pal: { shirt: '#e08a3a', pants: '#2a3348', hair: '#6a3a1a', skin: '#f4d2b0' }, opt: {},
      lines: [['Abi, oyun bilgisayarı toplarsan bana da öğret!', 'Ekran kartı büyük olsun, ben hep öyle isterim.'], ['Ben büyüyünce tamirci olacağım!']] });
    sc.npcs.push({ id: 'hanim', name: 'Nermin Hanım', x: 16 * T + 4, y: 11 * T + 4, dir: 'right', wander: true, pal: { shirt: '#7a4fc9', pants: '#3a2a4a', hair: '#8a8a8a', skin: '#e8c4a0' }, opt: {},
      lines: [['Laptopum ağır açılıyor evladım, kaç para bakarsın?', 'Şimdilik acelem yok, bir gün uğrarım.']] });
    sc.cat = { x: 30 * T, y: 27 * T, dir: 'left', frame: 0, tx: 30 * T, ty: 27 * T, wait: 1 };
    return sc;
  }

  /* ================================================================ DÜKKAN == */
  function buildShop() {
    const sc = interior('shop', 'Tamir Dükkanı', 'f', { wall: '#3d7096', trim: '#2c5470' });
    const add = p => { sc.props.push(p); return p; };
    add(P('shelf', 2 * T, 26, { seed: 3 })); add(P('shelf', 5 * T + 4, 26, { seed: 8 }));
    add(P('shelf', 22 * T, 26, { seed: 13 })); add(P('shelf', 25 * T, 26, { seed: 19 }));
    add(P('window', 8 * T + 8, 15)); add(P('window', 19 * T - 6, 15));
    add(P('clock', 14 * T + 9, 20)); add(P('poster', 12 * T - 2, 16)); add(P('poster', 17 * T + 4, 16));
    const bench = add(P('workbench', 200, 34));
    add(P('counter', 96, 112));
    add(P('barrel', 27 * T + 2, 11 * T));
    add(P('crate', 27 * T, 13 * T));
    sc.bench = bench;
    sc.doors.push({ x: 14 * T, y: 16 * T - 6, w: 32, h: 22, to: 'street', dir: 'down', exit: 'shop' });
    sc.slots = [{ x: 112, y: 146 }, { x: 170, y: 146 }, { x: 300, y: 146 }, { x: 350, y: 120 }];
    sc.interact.push({ x: 240, y: 84, r: 30, label: 'Tezgah', text: 'Müşteri işini kabul edince cihaz tezgaha gelir. Önce bir müşteriyle konuş.', who: 'TEZGAH' });
    sc.dynamic = function () {
      const f = G.state.furn, out = [];
      if (f[0]) out.push(P('sofa', 24, 176));
      if (f[1]) out.push(P('lamp2', 68, 172));
      if (f[2]) out.push(P('shelf2', 432, 96));
      if (f[3]) out.push(P('rug', 214, 206));
      if (f[4]) out.push(P('plant', 438, 178));
      if (f[5]) out.push(P('tea', 20, 96));
      if (f[6]) out.push(P('aquarium', 108, 204));
      if (f[7]) out.push(P('vitrin', 156, 198));
      if (f[8]) out.push(P('tvstand', 290, 204));
      if (f[9]) out.push(P('klima', 342, 206));
      if (f[10]) out.push(P('koltuk', 366, 206));
      if (f[11]) out.push(P('avize', 224, 96));
      return out;
    };
    return sc;
  }

  /* ============================================================== MOBİLYACI == */
  function buildMobilyaci() {
    const sc = interior('mobilyaci', 'Mobilya Dünyası', 'i', { wall: '#2c5fa8', trim: '#244a86' });
    const add = p => { sc.props.push(p); return p; };
    [[24, 28], [110, 28], [330, 28], [400, 28]].forEach(a => add(P('flatrack', a[0], a[1])));
    add(P('neon', 220, 18, { text: 'MOBİLYA', color: '#ffd447' }));
    add(P('cart', 420, 200));
    const items = [
      { id: 0, k: 'sofa', x: 44, y: 92 }, { id: 1, k: 'lamp2', x: 180, y: 96 }, { id: 2, k: 'shelf2', x: 280, y: 92 },
      { id: 3, k: 'rug', x: 360, y: 100 }, { id: 4, k: 'plant', x: 84, y: 180 }, { id: 5, k: 'tea', x: 200, y: 176 },
      { id: 6, k: 'aquarium', x: 24, y: 134 }, { id: 7, k: 'vitrin', x: 110, y: 130 }, { id: 8, k: 'tvstand', x: 200, y: 136 },
      { id: 9, k: 'klima', x: 262, y: 134 }, { id: 10, k: 'koltuk', x: 304, y: 138 }, { id: 11, k: 'avize', x: 380, y: 136 }
    ];
    sc.items = items;
    items.forEach(it => {
      const pr = add(P(it.k, it.x, it.y));
      it.prop = pr;
      const tagX = it.x + Math.round((pr.w - 28) / 2), tagY = it.y + pr.h + 2;
      add(P('pricetag', tagX, tagY, { text: G.moneyShort(G.FURN[it.id].price) }));
      sc.interact.push({ x: it.x + pr.w / 2, y: it.y + pr.h + 2, r: 26, label: G.FURN[it.id].name, shop: 'mobilyaci', who: 'MOBİLYA DÜNYASI' });
    });
    sc.doors.push({ x: 14 * T, y: 16 * T - 6, w: 32, h: 22, to: 'street', dir: 'down', exit: 'mobilyaci' });
    return sc;
  }

  /* ============================================================== TOPTANCI == */
  function buildToptanci() {
    const sc = interior('toptanci', 'Toptancı', 'q', { wall: '#4a3a68', trim: '#3a2c54' });
    const add = p => { sc.props.push(p); return p; };
    const rk = [
      { k: 'rack_termal', x: 84, y: 42, name: 'Termal Macun' }, { k: 'rack_sivi', x: 218, y: 42, name: 'Sıvı Metal' }, { k: 'rack_parca', x: 352, y: 42, name: 'Yedek Parça' }
    ];
    rk.forEach(r => {
      add(P(r.k, r.x, r.y));
      sc.interact.push({ x: r.x + 23, y: r.y + 40, r: 26, label: r.name, shop: 'toptanci', who: 'TOPTANCI' });
    });
    add(P('pallet', 36, 148)); add(P('pallet', 420, 156)); add(P('pallet', 52, 196));
    add(P('crate', 440, 110)); add(P('barrel', 30, 110));
    add(P('window', 30, 15)); add(P('window', 420, 15)); add(P('clock', 14 * T + 9, 20));
    add(P('counter', 208, 140));
    sc.interact.push({ x: 240, y: 172, r: 30, label: 'Bekir Usta', shop: 'toptanci', who: 'TOPTANCI' });
    sc.npcs.push({ id: 'bekir', name: 'Bekir Usta', x: 232, y: 118, dir: 'down', pal: { shirt: '#c9a44f', pants: '#332b1c', hair: '#3a3a3a', skin: '#d9a878' }, opt: { apron: '#4a3a68', beard: true }, lines: [['Hoş geldin! Ne lazımsa raflardan bak.']], noTalk: true });
    sc.doors.push({ x: 14 * T, y: 16 * T - 6, w: 32, h: 22, to: 'street', dir: 'down', exit: 'toptanci' });
    return sc;
  }

  G.buildScenes = function () {
    G.scenes.street = buildStreet();
    G.scenes.shop = buildShop();
    G.scenes.mobilyaci = buildMobilyaci();
    G.scenes.toptanci = buildToptanci();
    Object.keys(G.scenes).forEach(k => { G.scenes[k].cache = null; });
  };

  /* zemin önbelleği: tüm sahne bir kez çizilir */
  G.groundCache = function (sc) {
    if (sc.cache) return sc.cache;
    const cv = G.canvas(sc.w * T, sc.h * T);
    for (let y = 0; y < sc.h; y++) for (let x = 0; x < sc.w; x++) G.drawTile(cv.x, sc.ground[y][x], x * T, y * T, x, y, sc.theme);
    sc.cache = cv.c;
    return sc.cache;
  };
})();
