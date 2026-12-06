/* extra7.js : v12 — YARIM BIRAKILAN TEMİZLİK. Fan fırçalama, eski macunu silme ve virüs taraması
   gibi "temizlik" adımları tamamlanmadan bitirilebilir. Geriye kalan kir/virüs oranına göre
   hata sayılır (yıldız kırılır) ve ücretten kesinti yapılır. Zor modda çok kirli bırakmak cihazı bozar.
   extra6.js'ten sonra yüklenir. */
'use strict';
(function () {
  const S = G.steps, T = S.types, C = G.C, wb = G.wb;
  const BTN = { x: 308, y: 28, w: 80, h: 20 };      // "YARIM BIRAK" düğmesi (yakın çekim alanının sağ üstü)
  const CUT = 0.4;                                    // kalan oranın ücrete etkisi (%100 kir = -%40)
  const CUT_MAX = 0.6;

  Object.assign(G.EN, {
    'YARIM BIRAK': 'LEAVE IT', 'EMİN MİSİN?': 'SURE?',
    'Emin misin? Puan kırılır!': 'Sure? Points will drop!',
    'Yarım bıraktın! Puan kırıldı.': 'Left unfinished! Points deducted.',
    'Eksik temizlik': 'Unfinished cleaning'
  });
  /* dinamik metinler için çeviri kaydı */
  const reg = (tr, en) => { G.EN[tr] = en; return tr; };
  const en = s => G.EN[s] || s;

  /* her tür için: kalan oran, ad, cihaza yansıtma, kayıt satırı */
  const KINDS = {
    brush: {
      left: s => s.cells.reduce((a, c) => a + c.d, 0) / s.cells.length,
      name: s => s.t.title,
      apply: (w, s, left) => s.t.parts.forEach(id => { const p = w.findPart(id); if (p) p.dust = left; }),
      note: (n, p) => [n + ' yarım bırakıldı (%' + p + ' toz kaldı)', en(n) + ' left unfinished (' + p + '% dust left)'],
      fault: n => [n + ' yeterince temizlenmedi', en(n) + ' was not cleaned enough']
    },
    wipe: {
      left: s => s.cells.reduce((a, b) => a + b, 0) / 100,
      name: s => s.cfg.gpu ? 'Ekran kartı çekirdeği' : 'İşlemci çekirdeği',
      apply: (w, s, left) => { const p = w.findPart(s.cfg.part); if (p && p.paste) p.paste.old = left; },
      note: (n, p) => [n + ': eski macun yarım silindi (%' + p + ' kaldı)', en(n) + ': old paste half wiped off (' + p + '% left)'],
      fault: n => [n + ' yeterince temizlenmedi', en(n) + ' was not cleaned enough']
    },
    scan: {
      left: s => Math.max(0, (s.need - s.killed) / s.need),
      name: () => 'Virüs taraması',
      apply: () => { },
      note: (n, p) => ['Virüs taraması yarım bırakıldı (%' + p + ' virüs kaldı)', 'Virus scan left unfinished (' + p + '% of viruses left)'],
      fault: () => ['Sistemde virüs kaldı', 'Viruses were left on the system']
    }
  };

  function penalty(left) { return left > 0.6 ? 3 : left > 0.35 ? 2 : left > 0.12 ? 1 : 0.5; }

  function giveUp(w, s, type, left) {
    const K = KINDS[type], pct = Math.round(left * 100), name = K.name(s);
    w.mistakes += penalty(left);
    w.cleanCut += left * CUT;
    K.apply(w, s, left);
    const n = K.note(name, pct); w.log.push(reg(n[0], n[1]));
    s.cfg = Object.assign({}, s.cfg, { log: null });          // "temizledik" satırı yazılmasın
    if (w.hard && left > 0.35) {
      const f = K.fault(name); reg(f[0], f[1]);
      if (w.faults && w.faults.indexOf(f[0]) < 0) w.faults.push(f[0]);
    }
    w.say('Yarım bıraktın! Puan kırıldı.', C.red, 2.4); G.audio.sfx.deny();
    w.complete();
  }

  function press(w, s, type) {
    if (s.ask > 0) { giveUp(w, s, type, KINDS[type].left(s)); return; }
    s.ask = 2.5; G.audio.sfx.click();
    w.say('Emin misin? Puan kırılır!', C.amber, 2.5);
  }

  function hook(type) {
    const D = T[type]; if (!D) return;
    const en0 = D.enter, dn0 = D.down, up0 = D.up, ud0 = D.update, dr0 = D.draw;
    D.enter = function (w, s) { s.ask = 0; s.hold = false; if (en0) en0.call(D, w, s); };
    D.down = function (w, s, x, y) {
      if (S.hit(x, y, BTN)) { s.hold = true; press(w, s, type); return; }
      if (dn0) dn0.call(D, w, s, x, y);
    };
    D.up = function (w, s, x, y) { s.hold = false; if (up0) up0.call(D, w, s, x, y); };
    D.update = function (w, s, dt) {
      if (s.ask > 0) s.ask -= dt;
      if (s.hold) { if (w.ptr.down) return; s.hold = false; }   // düğmeye basılıyken fırça/silme çalışmasın
      if (ud0) ud0.call(D, w, s, dt);
    };
    D.draw = function (w, s, ctx) {
      dr0.call(D, w, s, ctx);
      if (s.done) return;
      const ask = s.ask > 0;
      S.button(ctx, BTN.x, BTN.y, BTN.w, BTN.h, ask ? 'EMİN MİSİN?' : 'YARIM BIRAK', ask ? C.red : C.dim, 11);
    };
  }
  ['brush', 'wipe', 'scan'].forEach(hook);

  /* ---------------------------------------------------- iş sonu: kesinti --- */
  const ws = wb.start, wf = wb.finish, wd = wb.draw;
  wb.start = function (cfg) { wb.cleanCut = 0; ws.call(wb, cfg); };
  wb.finish = function () {
    wf.call(wb);
    const r = wb.result, cut = Math.min(CUT_MAX, wb.cleanCut || 0);
    r.cut = 0;
    if (!r || cut <= 0 || !r.total) return;
    const before = r.total, k = 1 - cut;
    r.base = Math.round(r.base * k); r.tip = Math.round(r.tip * k); r.bonus = Math.round(r.bonus * k);
    r.total = r.base + r.tip + r.bonus; r.cut = before - r.total;
  };
  wb.draw = function (ctx) {
    wd.call(wb, ctx);
    const R = wb.result;
    if (wb.mode === 'result' && R && R.cut > 0 && R.t > 2.0) {
      G.text(ctx, 'Eksik temizlik', 300, 101, { size: 12, color: C.red });
      G.text(ctx, '-₺' + R.cut, 448, 101, { size: 12, align: 'right', color: C.red });
    }
  };
})();
