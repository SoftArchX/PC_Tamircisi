/* input.js : klavye, ekran joystick'i, butonlar, işaretçi (dokunmatik + fare),
   tam ekran ve ekrana sığdırma */
'use strict';

G.input = (function () {
  const I = {
    keys: {}, joy: { x: 0, y: 0 }, ptr: { x: 0, y: 0, down: false, id: null },
    touch: false
  };
  const $ = id => document.getElementById(id);

  /* modlara göre main.js tarafından doldurulan geri çağrılar */
  I.onAction = G.noop;     // E / A
  I.onCancel = G.noop;     // Esc / B
  I.onKey = G.noop;        // sayı tuşları vb.
  I.onDown = G.noop;       // (x, y) dahili koordinat
  I.onMove = G.noop;
  I.onUp = G.noop;

  /* --------------------------------------------------------- klavye --- */
  const MOVE_KEYS = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'];
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (MOVE_KEYS.includes(k) || k === ' ') e.preventDefault();
    if (I.keys[k]) return;                       // tekrar eden olayları yut
    I.keys[k] = true;
    if (k === 'e' || k === 'enter' || k === ' ') I.onAction();
    else if (k === 'escape' || k === 'q' || k === 'backspace') I.onCancel();
    else I.onKey(k);
  });
  window.addEventListener('keyup', e => { I.keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { I.keys = {}; I.joy.x = I.joy.y = 0; });

  /* hareket vektörü: klavye + joystick */
  I.move = function () {
    let x = 0, y = 0;
    if (I.keys.arrowleft || I.keys.a) x -= 1;
    if (I.keys.arrowright || I.keys.d) x += 1;
    if (I.keys.arrowup || I.keys.w) y -= 1;
    if (I.keys.arrowdown || I.keys.s) y += 1;
    if (x || y) { const l = Math.hypot(x, y); return { x: x / l, y: y / l }; }
    return { x: I.joy.x, y: I.joy.y };
  };

  /* ------------------------------------------------ ekran joystick'i --- */
  function setupJoystick() {
    const base = $('joy'), knob = $('joyKnob');
    let active = null;
    function upd(e) {
      const r = base.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const len = Math.hypot(dx, dy);
      const k = len > R ? R / len : 1;
      const kx = dx * k, ky = dy * k;
      knob.style.transform = 'translate(' + kx + 'px,' + ky + 'px)';
      const nx = kx / R, ny = ky / R, m = Math.hypot(nx, ny);
      if (m < 0.22) { I.joy.x = 0; I.joy.y = 0; }
      else { I.joy.x = nx / Math.max(m, 0.0001) * Math.min(1, (m - 0.15) / 0.7); I.joy.y = ny / Math.max(m, 0.0001) * Math.min(1, (m - 0.15) / 0.7); }
    }
    function end() { active = null; I.joy.x = I.joy.y = 0; knob.style.transform = 'translate(0,0)'; }
    base.addEventListener('pointerdown', e => { e.preventDefault(); active = e.pointerId; base.setPointerCapture(e.pointerId); upd(e); });
    base.addEventListener('pointermove', e => { if (active === e.pointerId) { e.preventDefault(); upd(e); } });
    base.addEventListener('pointerup', e => { if (active === e.pointerId) end(); });
    base.addEventListener('pointercancel', e => { if (active === e.pointerId) end(); });
    base.addEventListener('lostpointercapture', end);
  }

  function setupButtons() {
    const bind = (id, fn) => {
      const el = $(id);
      el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('down'); fn(); });
      const up = () => el.classList.remove('down');
      el.addEventListener('pointerup', up); el.addEventListener('pointerleave', up); el.addEventListener('pointercancel', up);
    };
    bind('btnA', () => I.onAction());
    bind('btnB', () => I.onCancel());
  }

  /* ------------------------------------------ canvas işaretçi olayları --- */
  function toCanvas(e) {
    const c = $('game'), r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (G.W / r.width), y: (e.clientY - r.top) * (G.H / r.height) };
  }
  function setupPointer() {
    const c = $('game');
    c.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (I.ptr.down) return;                    // tek parmak
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* yok say */ }
      const p = toCanvas(e);
      I.ptr = { x: p.x, y: p.y, down: true, id: e.pointerId };
      I.onDown(p.x, p.y);
    });
    c.addEventListener('pointermove', e => {
      const p = toCanvas(e);
      I.ptr.x = p.x; I.ptr.y = p.y;
      if (!I.ptr.down || I.ptr.id === e.pointerId) I.onMove(p.x, p.y);
    });
    const up = e => {
      if (I.ptr.id !== e.pointerId) return;
      const p = toCanvas(e);
      I.ptr.down = false; I.ptr.id = null; I.ptr.x = p.x; I.ptr.y = p.y;
      I.onUp(p.x, p.y);
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('contextmenu', e => e.preventDefault());
  }

  /* ------------------------------------------ ekrana sığdır + tam ekran --- */
  I.resize = function () {
    const scr = $('screen');
    // görünür alan: adres çubuğu / tam ekran geçişi / çentik hesaba katılır
    const vv = window.visualViewport;
    let w = Math.min(window.innerWidth || 0, document.documentElement.clientWidth || 1e9, vv ? vv.width : 1e9);
    let h = Math.min(window.innerHeight || 0, vv ? vv.height : 1e9);
    if (!isFinite(w) || w <= 0) w = 480;
    if (!isFinite(h) || h <= 0) h = 270;
    document.documentElement.style.setProperty('--vh', Math.floor(h) + 'px');
    let padX = 0, padY = 0;
    try {
      const cs = getComputedStyle(document.body);
      padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    } catch (e) { /* yok say */ }
    w = Math.max(1, w - padX); h = Math.max(1, h - padY);
    const s = Math.min(w / G.W, h / G.H);
    const pw = Math.max(1, Math.floor(G.W * s)), ph = Math.max(1, Math.floor(G.H * s));
    scr.style.width = pw + 'px'; scr.style.height = ph + 'px';
    document.documentElement.style.setProperty('--u', (pw / G.W).toFixed(4) + 'px');
    I.scale = pw / G.W;
  };
  // tarayıcılar yeni boyutu geç bildirebilir: birkaç kez yeniden ölç
  I.resizeSoon = function () { I.resize(); [60, 200, 500, 1000].forEach(t => setTimeout(I.resize, t)); };

  I.isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

  I.enterFullscreen = function () {
    const el = document.documentElement;
    try {
      const p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' })
        : (el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null);
      const lock = () => {
        try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(G.noop); } catch (e) { /* yok say */ }
      };
      if (p && p.then) p.then(lock).catch(G.noop); else lock();
    } catch (e) { /* tam ekran desteklenmiyor */ }
  };
  I.exitFullscreen = function () {
    try { if (document.exitFullscreen) document.exitFullscreen(); else if (document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch (e) { /* yok say */ }
  };
  I.toggleFullscreen = function () { I.isFullscreen() ? I.exitFullscreen() : I.enterFullscreen(); };

  I.showTouch = function (on) { document.body.classList.toggle('touch-on', !!on); };

  I.init = function () {
    setupJoystick(); setupButtons(); setupPointer();
    I.touch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    document.body.classList.toggle('touch', I.touch);
    window.addEventListener('resize', I.resizeSoon);
    window.addEventListener('orientationchange', I.resizeSoon);
    document.addEventListener('fullscreenchange', I.resizeSoon);
    document.addEventListener('webkitfullscreenchange', I.resizeSoon);
    window.addEventListener('pageshow', I.resizeSoon);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', I.resize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(I.resize).catch(G.noop);
    // ilk dokunuşta dokunmatik kontrolleri aç (hibrit cihazlar için)
    window.addEventListener('touchstart', () => { if (!I.touch) { I.touch = true; document.body.classList.add('touch'); } }, { passive: true });
    document.addEventListener('gesturestart', e => e.preventDefault());
    document.addEventListener('dblclick', e => e.preventDefault());
    I.resizeSoon();
  };

  return I;
})();
