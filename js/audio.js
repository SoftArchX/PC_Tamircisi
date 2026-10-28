/* audio.js : WebAudio ile üretilen efektler ve sakin bir arka plan müziği */
'use strict';

G.audio = (function () {
  const A = { ctx: null, master: null, muted: false, musicOn: false, _timer: null, _beat: 0, noiseBuf: null };

  A.init = function () {
    if (A.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      A.ctx = new AC();
      A.master = A.ctx.createGain();
      A.master.gain.value = A.muted ? 0 : 0.9;
      A.master.connect(A.ctx.destination);
      // 1 saniyelik beyaz gürültü tamponu
      const len = A.ctx.sampleRate;
      const buf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      A.noiseBuf = buf;
    } catch (e) { A.ctx = null; }
  };

  A.unlock = function () {
    A.init();
    if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume();
  };

  A.setMuted = function (m) {
    A.muted = m;
    if (A.master) A.master.gain.value = m ? 0 : 0.9;
  };
  A.toggleMute = function () { A.setMuted(!A.muted); return A.muted; };

  /* tek ton: frekans, süre, dalga, ses, opsiyonel kayma */
  A.tone = function (freq, dur, type, vol, slideTo, delay) {
    if (!A.ctx || A.muted) return;
    const t0 = A.ctx.currentTime + (delay || 0);
    const o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol == null ? 0.05 : vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g); g.connect(A.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  };

  /* filtrelenmiş gürültü: sürtme, sıkma, lehim cızırtısı */
  A.noise = function (dur, vol, freq, q, type) {
    if (!A.ctx || A.muted || !A.noiseBuf) return;
    const t0 = A.ctx.currentTime;
    const s = A.ctx.createBufferSource(); s.buffer = A.noiseBuf;
    const f = A.ctx.createBiquadFilter(); f.type = type || 'bandpass';
    f.frequency.value = freq || 1500; f.Q.value = q || 1;
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.05, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    s.connect(f); f.connect(g); g.connect(A.master);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
  };

  /* ---------------------------------------------------- efekt kataloğu --- */
  A.sfx = {
    click:  () => A.tone(520, 0.06, 'square', 0.04),
    step:   () => A.tone(300, 0.05, 'triangle', 0.035),
    talk:   () => A.tone(240 + Math.random() * 120, 0.04, 'square', 0.025),
    cash:   () => { A.tone(880, 0.09, 'square', 0.05); A.tone(1180, 0.14, 'square', 0.05, 0, 0.09); },
    deny:   () => A.tone(160, 0.18, 'sawtooth', 0.05, 110),
    door:   () => { A.tone(180, 0.12, 'triangle', 0.06, 90); A.noise(0.08, 0.03, 700, 1); },
    pop:    () => A.tone(700, 0.08, 'sine', 0.06, 1200),
    snap:   () => { A.tone(420, 0.05, 'square', 0.05); A.tone(640, 0.06, 'square', 0.04, 0, 0.04); },
    ratchet:(p) => { A.tone(300 + (p || 0) * 260, 0.035, 'square', 0.03); A.noise(0.03, 0.02, 3000, 3); },
    rub:    () => A.noise(0.09, 0.028, 2400, 0.7),
    brush:  () => A.noise(0.07, 0.03, 4200, 0.6, 'highpass'),
    squeeze:() => A.noise(0.1, 0.03, 500, 2),
    solder: () => A.noise(0.12, 0.03, 6000, 0.5, 'highpass'),
    beep:   (f) => A.tone(f || 880, 0.1, 'sine', 0.06),
    buzz:   () => A.tone(110, 0.2, 'sawtooth', 0.05),
    tick:   () => A.tone(1000, 0.02, 'square', 0.02),
    boot:   () => { [440, 554, 659, 880].forEach((f, i) => A.tone(f, 0.12, 'square', 0.04, 0, i * 0.09)); },
    success:() => { [523, 659, 784, 1047].forEach((f, i) => A.tone(f, 0.16, 'square', 0.05, 0, i * 0.11)); },
    fail:   () => { A.tone(300, 0.2, 'sawtooth', 0.05, 150); },
    star:   (i) => A.tone(660 + (i || 0) * 180, 0.18, 'triangle', 0.07)
  };

  /* --------------------------------------------------- arka plan müziği --- */
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];       // majör pentatonik
  const BASE = 196;                                 // G3
  const PATTERN = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 2, 3];
  const BASS = [0, 0, 3, 3, 4, 4, 2, 2];

  function noteHz(semi) { return BASE * Math.pow(2, semi / 12); }

  function tick() {
    if (!A.ctx || A.muted || !A.musicOn) return;
    const b = A._beat++;
    const n = PATTERN[b % PATTERN.length];
    if (b % 2 === 0 || Math.random() < 0.35) A.tone(noteHz(SCALE[n % SCALE.length]) * 2, 0.5, 'triangle', 0.022);
    if (b % 4 === 0) A.tone(noteHz(SCALE[BASS[(b / 4) % BASS.length | 0] % SCALE.length]) / 2, 1.1, 'sine', 0.04);
  }

  A.startMusic = function () {
    if (A._timer) return;
    A.musicOn = true;
    A._timer = setInterval(tick, 430);
  };
  A.stopMusic = function () {
    A.musicOn = false;
    if (A._timer) { clearInterval(A._timer); A._timer = null; }
  };

  return A;
})();
