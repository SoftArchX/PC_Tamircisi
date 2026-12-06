/* world.js : gezilebilir dünya — oyuncu, NPC'ler, müşteriler, çarpışma,
   etkileşim, kamera, gün/gece ışığı ve çizim */
'use strict';

G.world = (function () {
  const Wd = { scene: null, player: null, customers: [], cam: { x: 0, y: 0 }, t: 0, spawnCd: 3, dyn: [], doorLock: 0, stepT: 0, prompt: null, talk: {} };
  const T = G.T;
  const SPEED = 66;

  /* -------------------------------------------------------- gün / gece --- */
  G.dayTint = function (time) {
    // [r,g,b,alpha]
    if (time < 16 * 60 + 30) return [0, 0, 0, 0];
    if (time < 19 * 60 + 30) { const k = (time - (16 * 60 + 30)) / 180; return [255, 140 - 40 * k, 60 + 30 * k, 0.05 + 0.2 * k]; }
    const k = Math.min(1, (time - (19 * 60 + 30)) / 90);
    return [18, 16, 56, 0.25 + 0.32 * k];
  };

  /* ---------------------------------------------------------------- sahne --- */
  Wd.props = function () {
    return Wd.scene.dynamic ? Wd.scene.props.concat(Wd.dyn) : Wd.scene.props;
  };
  Wd.refresh = function () { Wd.dyn = Wd.scene && Wd.scene.dynamic ? Wd.scene.dynamic() : []; };

  Wd.enter = function (id, x, y, dir) {
    Wd.scene = G.scenes[id];
    G.state.scene = id;
    const p = Wd.player = Wd.player || { x: 0, y: 0, dir: 'down', frame: 0, ft: 0, moving: false };
    p.x = x; p.y = y; p.dir = dir || 'up'; p.moving = false;
    Wd.refresh();
    Wd.doorLock = 0.5;
    Wd.snapCamera();
  };

  Wd.feet = e => ({ x: e.x + 3, y: e.y + 17, w: 10, h: 5 });

  Wd.blocked = function (fx, fy, fw, fh, self) {
    const sc = Wd.scene;
    if (fx < 0 || fy < 0 || fx + fw > sc.w * T || fy + fh > sc.h * T) return true;
    const x0 = Math.floor(fx / T), x1 = Math.floor((fx + fw - 0.01) / T), y0 = Math.floor(fy / T), y1 = Math.floor((fy + fh - 0.01) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (G.SOLID_TILES.has(sc.ground[ty][tx])) return true;
    }
    const r = { x: fx, y: fy, w: fw, h: fh };
    for (const p of Wd.props()) for (const s of p.solids) if (G.overlap(r, s)) return true;
    if (sc.id === 'shop') for (const c of Wd.customers) if (c !== self && G.overlap(r, Wd.feet(c))) return true;
    for (const n of sc.npcs) if (n !== self && G.overlap(r, Wd.feet(n))) return true;
    if (self !== Wd.player && Wd.player && G.overlap(r, Wd.feet(Wd.player))) return true;
    return false;
  };

  /* ------------------------------------------------------------ müşteriler --- */
  Wd.canSpawn = function () {
    const st = G.state;
    return st.time < G.OPEN_END && Wd.customers.length < 3;
  };

  Wd.spawnCustomer = function () {
    const sc = G.scenes.shop;
    const used = Wd.customers.map(c => c.slot);
    const free = sc.slots.map((s, i) => i).filter(i => used.indexOf(i) < 0);
    if (!free.length) return;
    const i = G.pick(free), s = sc.slots[i];
    const c = G.jobs.makeCustomer();
    Object.assign(c, { x: 14 * T + 8, y: 15 * T - 4, slot: i, state: 'enter', path: [{ x: 14 * T + 8, y: s.y }, { x: s.x, y: s.y }], dir: 'up', frame: 0, ft: 0, bob: Math.random() * 6 });
    Wd.customers.push(c);
    if (G.state.scene === 'shop') G.audio.sfx.door();
  };

  Wd.removeCustomer = function (c) { Wd.customers = Wd.customers.filter(x => x !== c); };

  function moveToward(e, tx, ty, speed, dt) {
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
    if (d < 0.8) { e.x = tx; e.y = ty; return true; }
    const st = Math.min(d, speed * dt);
    e.x += dx / d * st; e.y += dy / d * st;
    e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    e.ft = (e.ft || 0) + dt;
    if (e.ft > 0.16) { e.ft = 0; e.frame = e.frame === 1 ? 2 : 1; }
    return false;
  }

  function updateCustomers(dt) {
    for (const c of Wd.customers) {
      c.bob += dt * 2.4;
      if (c.state === 'enter') {
        const w = c.path[0];
        if (!w) { c.state = 'wait'; c.frame = 0; c.dir = 'down'; continue; }
        if (moveToward(c, w.x, w.y, 44, dt)) c.path.shift();
      }
    }
    Wd.spawnCd -= dt;
    if (Wd.spawnCd <= 0) {
      Wd.spawnCd = G.rand(6, 11);
      if (Wd.canSpawn()) Wd.spawnCustomer();
    }
  }

  /* ---------------------------------------------------------- NPC / kedi --- */
  function updateNpcs(dt) {
    for (const n of Wd.scene.npcs) {
      if (!n.wander) continue;
      if (n.hx === undefined) { n.hx = n.x; n.hy = n.y; n.wt = 0; n.mv = 0; n.vx = 0; n.vy = 0; }
      n.wt -= dt;
      if (n.wt <= 0) {
        if (n.mv) { n.mv = 0; n.wt = G.rand(1.2, 3); n.frame = 0; }
        else {
          const a = G.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
          n.vx = a[0]; n.vy = a[1]; n.mv = 1; n.wt = G.rand(0.5, 1.3);
          n.dir = a[0] > 0 ? 'right' : (a[0] < 0 ? 'left' : (a[1] > 0 ? 'down' : 'up'));
        }
      }
      if (n.mv) {
        const nx = n.x + n.vx * 22 * dt, ny = n.y + n.vy * 22 * dt;
        const f = { x: nx + 3, y: ny + 17, w: 10, h: 5 };
        if (!Wd.blocked(f.x, f.y, f.w, f.h, n) && Math.abs(nx - n.hx) < 80 && Math.abs(ny - n.hy) < 60) { n.x = nx; n.y = ny; n.ft = (n.ft || 0) + dt; if (n.ft > 0.2) { n.ft = 0; n.frame = n.frame === 1 ? 2 : 1; } }
        else { n.mv = 0; n.wt = 0.6; n.frame = 0; }
      }
    }
    const c = Wd.scene.cat;
    if (c) {
      c.wait -= dt;
      if (c.wait <= 0 && Math.abs(c.x - c.tx) < 1 && Math.abs(c.y - c.ty) < 1) {
        c.tx = G.clamp(c.x + G.rand(-60, 60), 32, Wd.scene.w * T - 48); c.ty = G.clamp(c.y + G.rand(-40, 40), 19 * T, 29 * T);
        c.wait = G.rand(2, 6);
      }
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
      if (d > 1) { c.x += dx / d * 26 * dt; c.y += dy / d * 26 * dt; c.dir = dx < 0 ? 'left' : 'right'; c.ft = (c.ft || 0) + dt; c.frame = Math.floor(c.ft * 6) % 2; }
      else c.frame = 0;
    }
  }

  /* ------------------------------------------------------------- etkileşim --- */
  Wd.interactables = function () {
    const sc = Wd.scene, out = sc.interact.slice();
    if (sc.id === 'shop') for (const c of Wd.customers) if (c.state === 'wait') out.push({ x: c.x + 8, y: c.y + 20, r: 28, label: 'Konuş', customer: c });
    for (const n of sc.npcs) if (!n.noTalk) out.push({ x: n.x + 8, y: n.y + 20, r: 26, label: 'Konuş', npc: n });
    if (sc.cat) out.push({ x: sc.cat.x + 8, y: sc.cat.y + 8, r: 22, label: 'Sev', cat: true });
    return out;
  };

  Wd.nearest = function () {
    const p = Wd.player, px = p.x + 8, py = p.y + 20;
    let best = null, bd = 1e9;
    for (const it of Wd.interactables()) {
      const d = G.dist(px, py, it.x, it.y);
      if (d <= (it.r || 24) && d < bd) { bd = d; best = it; }
    }
    return best;
  };

  Wd.interact = function () {
    const it = Wd.nearest();
    if (it) G.game.runInteract(it);
  };

  /* ---------------------------------------------------------------- güncelle --- */
  Wd.snapCamera = function () {
    const p = Wd.player, sc = Wd.scene;
    Wd.cam.x = G.clamp(p.x + 8 - G.W / 2, 0, Math.max(0, sc.w * T - G.W));
    Wd.cam.y = G.clamp(p.y + 12 - G.H / 2, 0, Math.max(0, sc.h * T - G.H));
  };

  Wd.update = function (dt, canMove) {
    Wd.t += dt;
    if (Wd.doorLock > 0) Wd.doorLock -= dt;
    const p = Wd.player, sc = Wd.scene;
    if (canMove) {
      const v = G.input.move();
      p.moving = Math.abs(v.x) > 0.01 || Math.abs(v.y) > 0.01;
      if (p.moving) {
        const dx = v.x * SPEED * dt, dy = v.y * SPEED * dt;
        const f = Wd.feet(p);
        if (dx && !Wd.blocked(f.x + dx, f.y, f.w, f.h, p)) p.x += dx;
        const f2 = Wd.feet(p);
        if (dy && !Wd.blocked(f2.x, f2.y + dy, f2.w, f2.h, p)) p.y += dy;
        p.dir = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : (v.y > 0 ? 'down' : 'up');
        p.ft += dt; if (p.ft > 0.15) { p.ft = 0; p.frame = p.frame === 1 ? 2 : 1; }
        Wd.stepT -= dt; if (Wd.stepT <= 0) { Wd.stepT = 0.3; G.audio.sfx.step(); }
        // kapı kontrolü
        if (Wd.doorLock <= 0) {
          const ff = Wd.feet(p);
          for (const d of sc.doors) if (G.overlap(ff, d)) { G.game.useDoor(d); break; }
        }
      } else p.frame = 0;
    } else { p.moving = false; p.frame = 0; }
    if (sc.id === 'shop') updateCustomers(dt); else { Wd.spawnCd -= dt; if (Wd.spawnCd <= 0) { Wd.spawnCd = G.rand(6, 11); if (Wd.canSpawn()) Wd.spawnCustomer(); } }
    updateNpcs(dt);
    Wd.prompt = canMove ? Wd.nearest() : null;
    // kamera yumuşak takip
    const tx = G.clamp(p.x + 8 - G.W / 2, 0, Math.max(0, sc.w * T - G.W));
    const ty = G.clamp(p.y + 12 - G.H / 2, 0, Math.max(0, sc.h * T - G.H));
    Wd.cam.x += (tx - Wd.cam.x) * Math.min(1, dt * 8);
    Wd.cam.y += (ty - Wd.cam.y) * Math.min(1, dt * 8);
  };

  /* ------------------------------------------------------------------ çizim --- */
  function drawRequestIcon(ctx, px, py, icon, bob) {
    ctx.save(); ctx.translate(Math.round(px), Math.round(py + bob));
    ctx.fillStyle = '#111'; G.disc(ctx, 0, 0, 8, '#ffb703'); G.disc(ctx, 0, 0, 7, '#15121e');
    ctx.fillStyle = '#ffb703';
    if (icon === 'laptop') { ctx.fillRect(-5, -5, 10, 6); ctx.fillStyle = '#0a0a12'; ctx.fillRect(-4, -4, 8, 4); ctx.fillStyle = '#ffb703'; ctx.fillRect(-6, 2, 12, 2); }
    else { ctx.fillRect(-3, -6, 7, 10); ctx.fillStyle = '#0a0a12'; ctx.fillRect(-2, -5, 5, 2); ctx.fillStyle = '#4cc9f0'; ctx.fillRect(-2, -1, 2, 2); }
    ctx.restore();
  }

  Wd.draw = function (ctx) {
    const sc = Wd.scene, cam = Wd.cam, p = Wd.player;
    const cx = Math.round(cam.x), cy = Math.round(cam.y);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, G.W, G.H);
    ctx.save(); ctx.translate(-cx, -cy);
    ctx.drawImage(G.groundCache(sc), 0, 0);
    const props = Wd.props(), t = Wd.t;
    const onScreen = (x, y, w, h) => x + w > cx - 8 && x < cx + G.W + 8 && y + h > cy - 8 && y < cy + G.H + 8;
    for (const pr of props) if (pr.floor && onScreen(pr.x, pr.y, pr.w, pr.h)) G.props.draw(ctx, pr, t);
    for (const pr of props) if (pr.wall && onScreen(pr.x, pr.y, pr.w, pr.h)) G.props.draw(ctx, pr, t);

    const ents = [];
    for (const pr of props) if (!pr.floor && !pr.wall && onScreen(pr.x, pr.y, pr.w, pr.h)) ents.push({ y: pr.sortY, f: () => G.props.draw(ctx, pr, t) });
    for (const n of sc.npcs) ents.push({ y: n.y + 24, f: () => G.drawChar(ctx, n.x, n.y, n.pal, n.dir, n.frame || 0, n.opt) });
    if (sc.cat) ents.push({ y: sc.cat.y + 12, f: () => G.drawCat(ctx, sc.cat.x, sc.cat.y, sc.cat.frame, sc.cat.dir) });
    if (sc.id === 'shop') for (const c of Wd.customers) {
      ents.push({
        y: c.y + 24, f: () => {
          G.drawChar(ctx, c.x, c.y, c.pal, c.dir, c.frame, {});
          if (c.state === 'wait') drawRequestIcon(ctx, c.x + 8, c.y - 8, G.jobs.defs[c.jobKey].icon, Math.sin(c.bob) * 2);
        }
      });
    }
    ents.push({ y: p.y + 24, f: () => G.drawChar(ctx, p.x, p.y, G.PLAYER_PAL, p.dir, p.frame, G.PLAYER_OPT) });
    ents.sort((a, b) => a.y - b.y);
    ents.forEach(e => e.f());

    // ışıklar (gece lambaları)
    const tint = G.dayTint(G.state.time), ta = sc.interior ? tint[3] * 0.35 : tint[3];
    if (ta > 0.02) {
      ctx.restore();
      ctx.fillStyle = 'rgba(' + tint[0] + ',' + tint[1] + ',' + tint[2] + ',' + ta.toFixed(3) + ')';
      ctx.fillRect(0, 0, G.W, G.H);
      ctx.save(); ctx.translate(-cx, -cy);
      ctx.globalCompositeOperation = 'lighter';
      for (const pr of props) if (pr.light && onScreen(pr.light.x - pr.light.r, pr.light.y - pr.light.r, pr.light.r * 2, pr.light.r * 2)) {
        const g = ctx.createRadialGradient(pr.light.x, pr.light.y, 2, pr.light.x, pr.light.y, pr.light.r);
        const a = Math.min(0.5, ta * 1.5);
        g.addColorStop(0, 'rgba(255,214,120,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = g; ctx.fillRect(pr.light.x - pr.light.r, pr.light.y - pr.light.r, pr.light.r * 2, pr.light.r * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // isim etiketleri ve etkileşim balonu
    const pr = Wd.prompt;
    if (pr) {
      const bob = Math.sin(Wd.t * 6) * 1.5, lift = (pr.npc || pr.customer) ? 11 : 0;
      let bx = Math.round(pr.x), by = Math.round(pr.y - 38 - lift + bob);
      ctx.font = '12px ' + G.FONT;
      const label = (G.t || (x => x))(pr.label || 'Etkileşim'), w = Math.ceil(ctx.measureText(label).width) + 26;
      bx = Math.round(G.clamp(bx, w / 2 + 2, G.W - w / 2 - 2)); by = Math.max(by, 20);
      G.pbox(ctx, bx - w / 2, by, w, 15, 'rgba(15,12,24,.9)', G.C.amber);
      G.disc(ctx, bx - w / 2 + 9, by + 7, 5, G.C.amber);
      G.text(ctx, G.input.touch ? 'A' : 'E', bx - w / 2 + 9, by + 2, { size: 11, align: 'center', color: '#20242e', shadow: false });
      G.text(ctx, label, bx - w / 2 + 18, by + 1, { size: 12, color: G.C.cream });
    }
    for (const n of sc.npcs) {
      if (n.noTalk) continue;
      if (G.dist(p.x, p.y, n.x, n.y) < 44) G.text(ctx, n.name, n.x + 8, n.y - 10, { size: 11, align: 'center', color: G.C.teal });
    }
    ctx.restore();
  };

  return Wd;
})();
