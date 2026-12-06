/* extra8.js : v13 — TEZGAH BAKIMI. Dükkandaki tezgahın yanında E tuşuyla tezgahı temizle ve
   malzemeleri düzenle. Her iş tezgahı kirletir/dağıtır; çok kirli ya da dağınıksa ek hata sayılır,
   tertemiz ve düzenliyse küçük bir ücret bonusu gelir. extra7.js'ten sonra yüklenir. */
'use strict';
(function () {
  const U = G.ui, Gm = G.game, wb = G.wb;
  const MIN_CLEAN = 15, MIN_ORG = 10;      // dakika
  const BAD = 80, GOOD = 20;               // eşikler (%)
  const BONUS = 0.05;                      // düzenli tezgah ücret bonusu

  const add = (k, v) => { if (G.EN[k] === undefined) G.EN[k] = v; };
  const reg = (tr, en) => { G.EN[tr] = en; return tr; };
  [
    ['Tezgahı Temizle (15 dk)', 'Clean the bench (15 min)'], ['Malzemeleri Düzenle (10 dk)', 'Organize supplies (10 min)'],
    ['Vazgeç', 'Never mind'], ['TEZGAH', 'WORKBENCH'],
    ['Tezgah zaten tertemiz.', 'The bench is already spotless.'], ['Malzemeler zaten düzenli.', 'The supplies are already tidy.'],
    ['Bugün için çok geç, dükkanı kapatma vakti.', 'It is too late today, time to close the shop.'],
    ['Tezgah temizlendi (15 dk)', 'Bench cleaned (15 min)'], ['Malzemeler düzenlendi (10 dk)', 'Supplies organized (10 min)'],
    ['Tezgah çok kirli ya da dağınık: ek hata sayılır!', 'The bench is very dirty or messy: it counts as an extra mistake!'],
    ['Düzenli tezgah: %5 bonus kazandık.', 'Tidy bench: we earned a 5% bonus.'],
    ['Kirli ya da dağınık tezgah yüzünden ek hata sayıldı.', 'A dirty or messy bench counted as an extra mistake.']
  ].forEach(a => add(a[0], a[1]));

  /* durum: kir (0-100) ve dağınıklık (0-100); düzen = 100 - dağınıklık */
  const ens = () => {
    const s = G.state;
    if (!s.bench) s.bench = { dirt: 10, mess: 15, day: s.day };
    return s.bench;
  };
  const clamp = v => Math.max(0, Math.min(100, v));

  /* ------------------------------------------------- tezgah başında E tuşu --- */
  const ri = Gm.runInteract;
  Gm.runInteract = function (it) {
    if (it && it.label === 'Tezgah' && !it.customer && !it.npc && !it.shop) { openBench(); return; }
    return ri.call(Gm, it);
  };

  function openBench() {
    const b = ens(), d = Math.round(b.dirt), o = Math.round(100 - b.mess);
    const text = reg(
      'Kir %' + d + ' · Düzen %' + o + '. Çok kirli ya da dağınık tezgah ek hata sayar, tertemiz ve düzenli tezgah bonus verir.',
      'Dirt ' + d + '% · Order ' + o + '%. A very dirty or messy bench counts as an extra mistake, a spotless and tidy one gives a bonus.');
    U.choice('TEZGAH', text, [
      { label: 'Tezgahı Temizle (15 dk)', cls: 'primary', run: () => act('clean') },
      { label: 'Malzemeleri Düzenle (10 dk)', cls: 'primary', run: () => act('org') },
      { label: 'Vazgeç', cls: '', run: G.noop }
    ]);
  }

  function act(kind) {
    const s = G.state, b = ens(), clean = kind === 'clean', cost = clean ? MIN_CLEAN : MIN_ORG;
    if ((clean ? b.dirt : b.mess) <= 3) { U.say('TEZGAH', [clean ? 'Tezgah zaten tertemiz.' : 'Malzemeler zaten düzenli.'], null); return; }
    if (s.time + cost >= G.DAY_END) { U.say('TEZGAH', ['Bugün için çok geç, dükkanı kapatma vakti.'], null); return; }
    (clean ? G.audio.sfx.brush : G.audio.sfx.snap)();
    U.fade(() => {
      s.time += cost;
      if (clean) b.dirt = 0; else b.mess = 0;
      U.updateClock();
    }, () => {
      G.audio.sfx.success();
      U.toast(clean ? 'Tezgah temizlendi (15 dk)' : 'Malzemeler düzenlendi (10 dk)', 'good');
    });
  }

  /* ------------------------------------- yeni gün: biraz toz birikir, düzen bozulur --- */
  const wuw = G.world.update;
  G.world.update = function (dt, free) {
    wuw.call(G.world, dt, free);
    const s = G.state;
    if (!s || typeof s.day !== 'number') return;
    const b = ens();
    if (b.day !== s.day) { b.dirt = clamp(b.dirt + 8); b.mess = clamp(b.mess + 4); b.day = s.day; }
  };

  /* ------------------------------------------------------ işin puanına etkisi --- */
  const ws = wb.start, wf = wb.finish;
  wb.start = function (cfg) {
    const b = ens();
    wb.neat = b.dirt <= GOOD && b.mess <= GOOD;
    ws.call(wb, cfg);
    if (b.dirt >= BAD || b.mess >= BAD) U.toast('Tezgah çok kirli ya da dağınık: ek hata sayılır!', 'bad');
  };
  wb.finish = function () {
    const b = ens(), bad = b.dirt >= BAD || b.mess >= BAD;
    if (bad) wb.mistakes += (b.dirt >= BAD ? 0.5 : 0) + (b.mess >= BAD ? 0.5 : 0);
    wf.call(wb);
    const r = wb.result;
    if (bad) wb.log.splice(wb.log.length - 1, 0, 'Kirli ya da dağınık tezgah yüzünden ek hata sayıldı.');
    if (r && wb.neat && r.total > 0) {
      const plus = Math.round(r.base * BONUS);
      r.bonus += plus; r.total += plus;
      wb.log.splice(wb.log.length - 1, 0, 'Düzenli tezgah: %5 bonus kazandık.');
    }
    b.dirt = clamp(b.dirt + G.rand(10, 18));       // her iş tezgahı kirletir ve dağıtır
    b.mess = clamp(b.mess + G.rand(14, 24));
  };

  /* ----------------------------------------------- tezgahın görünümü (kir / dağınıklık) --- */
  const pd = G.props.draw;
  G.props.draw = function (ctx, p, t) {
    pd.call(G.props, ctx, p, t);
    if (p.kind !== 'workbench' || !G.state || !G.state.bench) return;
    const b = G.state.bench, x = Math.round(p.x), y = Math.round(p.y);
    const R = (c, ox, oy, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + ox, y + oy, w, h); };
    const nd = Math.floor(b.dirt / 100 * 16);
    for (let i = 0; i < nd; i++) {
      const gx = 2 + Math.floor(G.hash(i, 5) * 76), gy = 12 + Math.floor(G.hash(5, i) * 5);
      R('rgba(58,46,34,.6)', gx, gy, 2, 1);
      if (i % 3 === 0) R('rgba(58,46,34,.35)', gx - 1, gy + 1, 4, 1);
    }
    const nm = Math.floor(b.mess / 100 * 9);
    for (let i = 0; i < nm; i++) {
      const gx = 4 + Math.floor(G.hash(i, 9) * 68), gy = 9 + Math.floor(G.hash(9, i) * 7), k = i % 3;
      if (k === 0) { R('#c9ccd6', gx, gy, 2, 2); R('#5d6273', gx + 1, gy + 1, 1, 1); }          // dağınık vida
      else if (k === 1) { R('#e8ebf5', gx, gy, 6, 4); R('#9096a6', gx + 1, gy + 1, 4, 1); }      // kağıt
      else { R('#1a1c25', gx, gy, 7, 1); R('#ffb703', gx + 6, gy, 1, 1); }                       // kablo
    }
  };
})();
