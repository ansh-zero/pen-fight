(() => {
  "use strict";

  // ---------- Settings ----------
  const W = 900, H = 560;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const PAGE = { x: 60, y: 50, w: 780, h: 460 };
  const LEN = 130, R = 10, HALF = LEN / 2 - R;
  const SPIN_FRICTION = 0.96, SUB = 4;
  const MAX_PULL = 150, MAX_SPEED = 16, WIN_SCORE = 3;
  const INK = "#1f2a44";
  const TEAM = ["#3f67d6", "#e0525a"];
  const BASE_REWARD = { easy: 30, medium: 50, hard: 90 };
  const AI = {
    easy:   { err: 0.35, lo: 0.7,  hi: 1.0,  pool: ["classic", "jet"] },
    medium: { err: 0.15, lo: 1.0,  hi: 1.35, pool: ["classic", "jet", "tank", "twirl"] },
    hard:   { err: 0.05, lo: 1.15, hi: 1.5,  pool: null },
  };

  // ---------- Pen types (all original designs) ----------
  // stat = [power, weight, spin] for the shop bars (1-5)
  const PENS = [
    { id: "classic", name: "Blue Ballpoint", price: 0, desc: "Balanced and reliable. Everyone starts here.",
      body: "#f4f6fb", cap: "#3f67d6", tip: "#cfd6e6", point: INK, fx: "",
      m: 1, rest: 0.85, power: 1, spin: 1, punch: 1, fric: 0.975, stat: [3, 3, 2] },
    { id: "jet", name: "Jet Gel", price: 120, desc: "Light and slippery. Flies fast, slides far.",
      body: "#38c7b5", cap: "#127a6e", tip: "#d7f5ef", point: INK, fx: "",
      m: 0.8, rest: 0.85, power: 1.18, spin: 1, punch: 1, fric: 0.978, stat: [4, 2, 2] },
    { id: "tank", name: "Heavy Marker", price: 220, desc: "A fat felt tip that hits like a truck.",
      body: "#f08a24", cap: "#3b2a1e", tip: "#6b4a2f", point: "#2a1c12", fx: "",
      m: 1.7, rest: 0.8, power: 0.95, spin: 0.6, punch: 1.05, fric: 0.972, stat: [2, 5, 1] },
    { id: "twirl", name: "Twirl Fountain", price: 320, desc: "Big spin on every flick. Great for sweeping hits.",
      body: "#7a1f4b", cap: "#d9a63c", tip: "#e9c76a", point: "#4a3510", fx: "shine",
      m: 1, rest: 0.85, power: 1.02, spin: 2.4, punch: 1, fric: 0.975, stat: [3, 3, 5] },
    { id: "neon", name: "Neon Highlighter", price: 450, desc: "Super bouncy. Opponents ricochet away.",
      body: "#d8ff3a", cap: "#ff4fa3", tip: "#b6e000", point: "#7a9a00", fx: "",
      m: 1.1, rest: 1.0, power: 1.05, spin: 1.2, punch: 1, fric: 0.976, stat: [3, 3, 3] },
    { id: "gold", name: "Golden Premium", price: 700, desc: "Heavy, powerful and stylish.",
      body: "#f2c94c", cap: "#8a5a00", tip: "#fff0b5", point: "#8a5a00", fx: "shine",
      m: 1.4, rest: 0.9, power: 1.1, spin: 1.2, punch: 1.12, fric: 0.975, stat: [4, 4, 3] },
    { id: "wand", name: "Star Wand Pencil", price: 1000, desc: "Sparkle trail and a BOOM shockwave on big hits.",
      body: "#8a4fe0", cap: "#ff7bd5", tip: "#f3dcb0", point: "#2b2b3a", fx: "spark",
      m: 1.25, rest: 0.92, power: 1.12, spin: 1.5, punch: 1.3, fric: 0.976, stat: [5, 4, 4] },
  ];
  const penById = (id) => PENS.find((p) => p.id === id) || PENS[0];

  // ---------- Arenas (desk variants) ----------
  const THEMES = [
    { id: "notebook", name: "Notebook Desk", price: 0, desc: "The classic ruled page.", desk: "#46647a", paper: "#fefefc", line: "#b9d3ea", style: "ruled", margin: true, ink: "rgba(43,75,168,.13)", border: "rgba(31,42,68,.55)" },
    { id: "graph", name: "Graph Paper", price: 150, desc: "Maths class vibes with a neat square grid.", desk: "#3d5a4a", paper: "#fbfff5", line: "#bfe3c4", style: "grid", ink: "rgba(30,110,60,.15)", border: "rgba(20,60,35,.6)" },
    { id: "wood", name: "Wooden Bench", price: 300, desc: "A real school bench. Mind the edge!", desk: "#2b1d14", paper: "#c58b55", line: "#a8713f", style: "wood", ink: "rgba(60,30,10,.22)", border: "rgba(50,25,8,.75)" },
    { id: "chalk", name: "Chalkboard", price: 450, desc: "Dusty green board with chalk lines.", desk: "#232a2a", paper: "#2f4a3f", line: "rgba(255,255,255,.12)", style: "ruled", ink: "rgba(255,255,255,.17)", border: "rgba(255,255,255,.55)" },
  ];
  const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

  // ---------- Save data ----------
  const KEY = "penFightSave.v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  const save = Object.assign({ coins: 0, owned: ["classic"], equipped: "classic", diff: "medium", muted: false, wins: 0, played: 0, pending: 0, arena: "notebook", arenas: ["notebook"], noMusic: false, seenHelp: false }, load());
  function sanitize() {
    if (!Array.isArray(save.owned) || !save.owned.includes("classic")) save.owned = ["classic"];
    if (!Array.isArray(save.arenas) || !save.arenas.includes("notebook")) save.arenas = ["notebook"];
    if (!save.owned.includes(save.equipped)) save.equipped = "classic";
    if (!save.arenas.includes(save.arena)) save.arena = "notebook";
    if (!AI[save.diff]) save.diff = "medium";
    save.coins = Math.max(0, Math.floor(+save.coins || 0));
    save.pending = Math.max(0, Math.floor(+save.pending || 0));
  }
  sanitize();
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage blocked */ } }

  // ---------- Elements ----------
  const $ = (id) => document.getElementById(id);
  const canvas = $("canvas"), ctx = canvas.getContext("2d");
  canvas.width = W * DPR; canvas.height = H * DPR;
  const menu = $("menu"), endScreen = $("endScreen"), banner = $("banner"), shop = $("shop"), help = $("help");

  // roundRect fallback for older browsers
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.min(Array.isArray(r) ? r[0] : r, w / 2, h / 2);
      this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
    };
  }

  // ---------- State ----------
  let mode = "cpu", names = ["You", "Computer"], scores = [0, 0];
  let pens = [], turn = 0, round = 0, state = "menu", drag = null, timer = 0, cpuTimeout = null;
  let fx = [], shake = 0, paused = false;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const isCpu = (p) => mode === "cpu" && p === 1;

  // ---------- Audio (synthesized with Web Audio, no files, no copyrighted samples) ----------
  const Snd = {
    ctx: null, master: null, buf: null,
    init() {
      if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination);
      this.buf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
      const d = this.buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    },
    tone(f, d, type = "sine", v = 0.3, to = null, delay = 0) {
      if (!this.ctx || save.muted) return;
      const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + 0.03);
    },
    noise(d, v, f, to = null, type = "bandpass") {
      if (!this.ctx || save.muted) return;
      const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.buf; fl.type = type; fl.frequency.setValueAtTime(f, t);
      if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(fl); fl.connect(g); g.connect(this.master); s.start(t); s.stop(t + d + 0.03);
    },
    click() { this.tone(720, 0.05, "square", 0.07); },
    flick(p) { this.noise(0.2, 0.18 + p * 0.25, 500, 2800); },
    hit(s) {
      const v = clamp(s / 12, 0.15, 1);
      this.noise(0.09, 0.5 * v, 1800); this.tone(170, 0.15, "sine", 0.6 * v, 60); this.tone(900 + rand(-80, 80), 0.05, "triangle", 0.14 * v);
    },
    boom() {
      this.tone(120, 0.5, "sawtooth", 0.3, 35); this.noise(0.4, 0.5, 600, 120, "lowpass");
      [1200, 1600, 2100, 2600].forEach((f, i) => this.tone(f, 0.18, "triangle", 0.12, null, 0.05 + i * 0.05));
    },
    fall() {   // whistle down, then a thump when the pen hits the floor
      this.tone(900, 0.5, "sine", 0.18, 140); this.tone(1100, 0.45, "triangle", 0.07, 200);
      setTimeout(() => { this.tone(95, 0.3, "sine", 0.6, 38); this.noise(0.14, 0.4, 600, 120, "lowpass"); }, 480);
    },
    claim() {   // cascade of coins
      for (let i = 0; i < 7; i++) { this.tone(880 + i * 90, 0.12, "square", 0.08, null, i * 0.07); this.tone(1320 + i * 90, 0.2, "triangle", 0.1, null, i * 0.07 + 0.03); }
      this.tone(2093, 0.5, "triangle", 0.14, null, 0.55);
    },
    round() { this.tone(440, 0.12, "triangle", 0.2); this.tone(660, 0.22, "triangle", 0.2, null, 0.1); },
    coin() { this.tone(988, 0.09, "square", 0.1); this.tone(1319, 0.28, "square", 0.1, null, 0.09); },
    win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.28, "triangle", 0.28, null, i * 0.13)); },
    lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.3, "sawtooth", 0.12, null, i * 0.18)); },
  };
  // ---------- Original background music (generated live: C - Am - F - G loop, 112 BPM) ----------
  const CHORDS = [{ r: 130.81, t: [0, 4, 7] }, { r: 110, t: [0, 3, 7] }, { r: 87.31, t: [0, 4, 7] }, { r: 98, t: [0, 4, 7] }];
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const MELODY = [
    [2, -1, -1, 3, -1, 2, -1, -1, 1, -1, 0, -1, -1, -1, -1, -1],
    [4, -1, -1, 3, -1, 2, -1, -1, 3, -1, -1, -1, 2, -1, 1, -1],
    [3, -1, -1, 2, -1, 0, -1, -1, 1, -1, 2, -1, -1, -1, -1, -1],
    [1, -1, 2, -1, 3, -1, -1, 4, 3, -1, 2, -1, 1, -1, 0, -1],
  ];
  const Music = {
    on: false, timer: null, step: 0, next: 0, gain: null,
    start() {
      if (!Snd.ctx || this.on || save.noMusic) return;
      const c = Snd.ctx;
      if (!this.gain) { this.gain = c.createGain(); this.gain.connect(Snd.master); }
      this.gain.gain.value = paused ? 0.05 : 0.16;
      this.on = true; this.step = 0; this.next = c.currentTime + 0.15;
      this.timer = setInterval(() => this.tick(), 60);
    },
    stop() { clearInterval(this.timer); this.on = false; },
    duck(v) { if (this.gain && Snd.ctx) this.gain.gain.setTargetAtTime(v, Snd.ctx.currentTime, 0.1); },
    voice(f, t, d, type, v, to) {
      const c = Snd.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(this.gain); o.start(t); o.stop(t + d + 0.03);
    },
    hat(t) {
      const c = Snd.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = Snd.buf; f.type = "highpass"; f.frequency.value = 7000;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      s.connect(f); f.connect(g); g.connect(this.gain); s.start(t); s.stop(t + 0.06);
    },
    tick() {
      const c = Snd.ctx, spb = 60 / 112 / 4;
      while (this.next < c.currentTime + 0.3) { this.play(this.step, this.next); this.next += spb; this.step = (this.step + 1) % 64; }
    },
    play(s, t) {
      const bar = s >> 4, st = s & 15, ch = CHORDS[bar];
      if (st === 0 || st === 8) { this.voice(ch.r, t, 0.45, "sine", 0.7); this.voice(110, t, 0.12, "sine", 0.5, 45); }
      if (st === 6 || st === 14) this.voice(ch.r, t, 0.2, "sine", 0.4);
      if (st % 2 === 0) this.voice(ch.r * 2 * Math.pow(2, ch.t[[0, 1, 2, 1][(st >> 1) & 3]] / 12), t, 0.28, "triangle", 0.28);
      const m = MELODY[bar][st];
      if (m >= 0) this.voice(SCALE[m], t, 0.3, "square", 0.07);
      if (st % 4 === 2) this.hat(t);
    },
  };

  ["pointerdown", "keydown", "touchstart"].forEach((ev) => window.addEventListener(ev, () => { Snd.init(); Music.start(); }, { passive: true }));

  // ---------- Arena (drawn once, sharp on high-DPI screens) ----------
  const board = document.createElement("canvas");
  board.width = W * DPR; board.height = H * DPR;

  function drawBoard(b, th) {
    b.fillStyle = th.desk; b.fillRect(0, 0, W, H);
    b.fillStyle = "rgba(0,0,0,.28)"; b.fillRect(PAGE.x + 8, PAGE.y + 9, PAGE.w, PAGE.h);
    b.fillStyle = th.paper; b.fillRect(PAGE.x, PAGE.y, PAGE.w, PAGE.h);
    b.strokeStyle = th.line; b.lineWidth = 2; b.beginPath();
    if (th.style === "ruled") {
      for (let y = PAGE.y + 36; y < PAGE.y + PAGE.h; y += 32) { b.moveTo(PAGE.x, y); b.lineTo(PAGE.x + PAGE.w, y); }
    } else if (th.style === "grid") {
      for (let y = PAGE.y + 28; y < PAGE.y + PAGE.h; y += 28) { b.moveTo(PAGE.x, y); b.lineTo(PAGE.x + PAGE.w, y); }
      for (let x = PAGE.x + 28; x < PAGE.x + PAGE.w; x += 28) { b.moveTo(x, PAGE.y); b.lineTo(x, PAGE.y + PAGE.h); }
    } else {
      for (let y = PAGE.y + 22; y < PAGE.y + PAGE.h; y += 23) { b.moveTo(PAGE.x, y); b.bezierCurveTo(PAGE.x + 260, y - 6, PAGE.x + 520, y + 7, PAGE.x + PAGE.w, y); }
    }
    b.stroke();
    if (th.margin) {
      b.strokeStyle = "#ef8a8f"; b.lineWidth = 3;
      b.beginPath(); b.moveTo(PAGE.x + 70, PAGE.y); b.lineTo(PAGE.x + 70, PAGE.y + PAGE.h); b.stroke();
      b.fillStyle = th.desk;
      for (const dy of [80, 230, 380]) { b.beginPath(); b.arc(PAGE.x + 28, PAGE.y + dy, 10, 0, 7); b.fill(); }
    }
    b.fillStyle = th.ink; b.font = "700 78px Caveat, 'Comic Sans MS', cursive"; b.textAlign = "center";
    b.fillText("Pen Fight!", PAGE.x + PAGE.w / 2 + (th.margin ? 30 : 0), PAGE.y + PAGE.h / 2 + 22);
    b.strokeStyle = th.border; b.lineWidth = 2; b.strokeRect(PAGE.x, PAGE.y, PAGE.w, PAGE.h);
  }

  function renderBoard() {
    const th = themeById(save.arena), b = board.getContext("2d");
    b.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawBoard(b, th);
    document.documentElement.style.setProperty("--desk", th.desk);
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = th.desk;
  }
  renderBoard();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(renderBoard);

  // ---------- Pens & physics ----------
  function makePen(id, x, y, a, t) {
    return { id, t, x, y, a, vx: 0, vy: 0, w: 0, out: false, fall: 0, m: t.m, I: (t.m * LEN * LEN) / 12 };
  }

  function ends(p) {
    const c = Math.cos(p.a) * HALF, s = Math.sin(p.a) * HALF;
    return [p.x - c, p.y - s, p.x + c, p.y + s];
  }

  function closest(p1x, p1y, q1x, q1y, p2x, p2y, q2x, q2y) {
    const d1x = q1x - p1x, d1y = q1y - p1y, d2x = q2x - p2x, d2y = q2y - p2y;
    const rx = p1x - p2x, ry = p1y - p2y;
    const a = d1x * d1x + d1y * d1y, e = d2x * d2x + d2y * d2y;
    const f = d2x * rx + d2y * ry, c = d1x * rx + d1y * ry, b = d1x * d2x + d1y * d2y;
    const d = a * e - b * b;
    let s = d > 1e-9 ? clamp((b * f - c * e) / d, 0, 1) : 0;
    let t = (b * s + f) / e;
    if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); }
    else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
    return [p1x + d1x * s, p1y + d1y * s, p2x + d2x * t, p2y + d2y * t];
  }

  function collide(a, b) {
    const [ax, ay, bx, by] = closest(...ends(a), ...ends(b));
    let nx = bx - ax, ny = by - ay, d = Math.hypot(nx, ny);
    if (d >= 2 * R) return;
    if (d < 1e-6) { nx = 1; ny = 0; d = 0; } else { nx /= d; ny /= d; }
    const push = (2 * R - d) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;

    const cx = (ax + bx) / 2, cy = (ay + by) / 2;
    const rax = cx - a.x, ray = cy - a.y, rbx = cx - b.x, rby = cy - b.y;
    const vax = a.vx - a.w * ray, vay = a.vy + a.w * rax;
    const vbx = b.vx - b.w * rby, vby = b.vy + b.w * rbx;
    const vn = (vbx - vax) * nx + (vby - vay) * ny;
    if (vn >= 0) return;
    const ra = rax * ny - ray * nx, rb = rbx * ny - rby * nx;
    const e = (a.t.rest + b.t.rest) / 2;
    const j = (-(1 + e) * vn) / (1 / a.m + 1 / b.m + (ra * ra) / a.I + (rb * rb) / b.I);
    const ja = j * b.t.punch, jb = j * a.t.punch;   // a strong pen shoves the other one harder
    a.vx -= (ja * nx) / a.m; a.vy -= (ja * ny) / a.m; a.w -= (ja * ra) / a.I;
    b.vx += (jb * nx) / b.m; b.vy += (jb * ny) / b.m; b.w += (jb * rb) / b.I;
    onHit(-vn, cx, cy, a, b);
  }

  const onPage = (p) => p.x > PAGE.x && p.x < PAGE.x + PAGE.w && p.y > PAGE.y && p.y < PAGE.y + PAGE.h;
  const still = (p) => p.vx === 0 && p.vy === 0 && p.w === 0;

  function step() {
    if (state !== "moving" && state !== "roundover") return;
    for (let i = 0; i < SUB; i++) {
      for (const p of pens) { p.x += p.vx / SUB; p.y += p.vy / SUB; p.a += p.w / SUB; }
      if (!pens[0].out && !pens[1].out) collide(pens[0], pens[1]);
    }
    for (const p of pens) {
      p.vx *= p.t.fric; p.vy *= p.t.fric; p.w *= SPIN_FRICTION;
      if (Math.hypot(p.vx, p.vy) < 0.05) { p.vx = 0; p.vy = 0; }
      if (Math.abs(p.w) < 0.002) p.w = 0;
      if (!p.out && !onPage(p)) { p.out = true; Snd.fall(); burst(p.x, p.y, 10, ["#ccd", "#aab"], 2.2, 30, "dot"); }
      if (p.out) p.fall = Math.min(1, p.fall + 0.025);
      if (p.t.fx === "spark" && !p.out && Math.hypot(p.vx, p.vy) > 1.5 && Math.random() < 0.6) {
        const [, , tx, ty] = ends(p);
        fx.push({ x: tx, y: ty, vx: rand(-0.6, 0.6), vy: rand(-0.6, 0.6), life: 34, max: 34, c: ["#ffe14d", "#ff7bd5", "#7be0ff"][(Math.random() * 3) | 0], r: rand(3, 6), kind: "star", rot: rand(0, 6) });
      }
    }
    if (state === "moving") {
      const fallen = pens.filter((p) => p.out);
      if (fallen.length === 2) endRound(-1);
      else if (fallen.length === 1) endRound(1 - fallen[0].id);
      else if (pens.every(still)) nextTurn();
    } else if (--timer <= 0) {
      afterRound();
    }
  }

  // ---------- Effects ----------
  function burst(x, y, n, cols, sp, life, kind) {
    for (let i = 0; i < n; i++) {
      const an = rand(0, 6.283), s = rand(0.3, 1) * sp;
      fx.push({ x, y, vx: Math.cos(an) * s, vy: Math.sin(an) * s, life: life * rand(0.6, 1), max: life, c: cols[i % cols.length], r: rand(2, kind === "star" ? 8 : 4), kind, rot: rand(0, 6) });
    }
  }

  function onHit(s, x, y, a, b) {
    if (s < 0.8) return;
    Snd.hit(s);
    shake = Math.max(shake, Math.min(9, s * 0.7));
    burst(x, y, Math.min(14, 4 + (s | 0)), [INK, TEAM[0], TEAM[1]], s * 0.5, 26, "dot");
    if (s > 3 && (a.t.punch >= 1.25 || b.t.punch >= 1.25)) {
      Snd.boom(); shake = Math.max(shake, 12);
      burst(x, y, 24, ["#ffe14d", "#ff7bd5", "#7be0ff", "#ffffff"], 7, 40, "star");
    }
  }

  function updateFx() {
    for (const q of fx) { q.x += q.vx; q.y += q.vy; q.vx *= 0.94; q.vy *= 0.94; q.life--; }
    fx = fx.filter((q) => q.life > 0);
    shake *= 0.86; if (shake < 0.3) shake = 0;
  }

  // ---------- Flow ----------
  function setStatus(text) { $("status").textContent = text; }

  function updateStatus() {
    if (state === "aim") setStatus(isCpu(turn) ? "Computer is aiming..." : `${names[turn]}: drag back from your pen and let go`);
    else if (state === "moving") setStatus("Pens flying!");
  }

  function updateScores() { $("score1").textContent = scores[0]; $("score2").textContent = scores[1]; }
  function updateCoins() { $("coins").textContent = save.coins; $("shopCoins").textContent = save.coins; }

  function cpuPen() {
    const pool = AI[save.diff].pool;
    const list = pool ? pool.map(penById) : PENS;
    return list[(Math.random() * list.length) | 0];
  }

  function start(selected) {
    claim(); setPause(false); document.body.classList.remove("in-menu");
    mode = selected;
    names = mode === "cpu" ? ["You", "Computer"] : ["Player 1", "Player 2"];
    $("name1").textContent = names[0]; $("name2").textContent = names[1];
    scores = [0, 0]; round = 0;
    updateScores();
    menu.classList.add("hidden"); endScreen.classList.add("hidden"); shop.classList.add("hidden");
    newRound();
  }

  function newRound() {
    round++;
    banner.classList.add("hidden");
    fx = [];
    const mine = penById(save.equipped);
    const theirs = mode === "cpu" ? cpuPen() : mine;   // 2 players: mirror match, so it is fair
    pens = [
      makePen(0, PAGE.x + 220, H / 2 + rand(-60, 60), rand(-0.35, 0.35), mine),
      makePen(1, PAGE.x + PAGE.w - 220, H / 2 + rand(-60, 60), Math.PI + rand(-0.35, 0.35), theirs),
    ];
    turn = (round + 1) % 2;
    beginAim();
  }

  function beginAim() {
    state = "aim";
    updateStatus();
    clearTimeout(cpuTimeout);
    syncUi();
    if (isCpu(turn)) cpuTimeout = setTimeout(cpuShot, 900);
  }

  function nextTurn() { turn = 1 - turn; beginAim(); }

  function endRound(winner) {
    state = "roundover"; timer = 90;
    if (winner >= 0) scores[winner]++;
    updateScores();
    Snd.round();
    const text = winner < 0 ? "Both pens fell. No point!" : `Round to ${names[winner]}!`;
    banner.textContent = text; banner.classList.remove("hidden"); setStatus(text);
  }

  function afterRound() {
    const champ = scores.findIndex((s) => s >= WIN_SCORE);
    if (champ < 0) { newRound(); return; }
    state = "matchover"; syncUi();
    banner.classList.add("hidden");
    $("endTitle").textContent = `Champion: ${names[champ]}!`;
    $("sbName1").textContent = names[0]; $("sbName2").textContent = names[1];
    $("sbScore1").textContent = scores[0]; $("sbScore2").textContent = scores[1];
    $("endText").textContent = mode === "cpu" ? (champ === 0 ? `You beat the computer on ${save.diff} level!` : "The computer won this time. Try again!") : "Great match!";
    const rw = $("endCoins");
    if (mode === "cpu") {
      const earned = champ === 0 ? BASE_REWARD[save.diff] + 10 * scores[0] : 5 * scores[0];
      save.pending += earned; save.played++; if (champ === 0) save.wins++;
      persist(); updatePending();
      rw.textContent = earned > 0 ? `You earned ${earned} coins. Claim them!` : "No coins this time. Win a match to earn more.";
      rw.classList.remove("hidden");
      if (champ === 0) Snd.win(); else Snd.lose();
    } else {
      rw.classList.add("hidden"); Snd.win(); updatePending();
    }
    endScreen.classList.remove("hidden");
    setStatus("Championship over");
  }

  function toMenu() {
    clearTimeout(cpuTimeout);
    document.body.classList.add("in-menu"); paused = false; $("pause").classList.add("hidden"); help.classList.add("hidden");
    state = "menu"; pens = []; drag = null; fx = []; syncUi(); updatePending();
    banner.classList.add("hidden"); endScreen.classList.add("hidden"); shop.classList.add("hidden");
    menu.classList.remove("hidden");
    setStatus("Pen Fight Championship");
  }

  // ---------- Shooting ----------
  function fire(p, jx, jy, rx, ry) {
    p.vx += jx * p.t.power; p.vy += jy * p.t.power;
    p.w += (0.35 * p.t.spin * (rx * jy - ry * jx)) / p.I;   // hitting near the end adds spin
    Snd.flick(clamp(Math.hypot(jx, jy) / MAX_SPEED, 0, 1));
    state = "moving";
    updateStatus();
  }

  function edgeDist(x, y) { return Math.min(x - PAGE.x, PAGE.x + PAGE.w - x, y - PAGE.y, PAGE.y + PAGE.h - y); }

  function cpuShot() {
    if (state !== "aim" || !isCpu(turn)) return;
    if (paused) { cpuTimeout = setTimeout(cpuShot, 300); return; }
    const lv = AI[save.diff], me = pens[1], foe = pens[0];
    let tx = foe.x, ty = foe.y;
    if (save.diff === "hard") {
      // aim at the end of the enemy pen that is closest to the page edge, to push it off
      const [x1, y1, x2, y2] = ends(foe);
      const [ex, ey] = edgeDist(x1, y1) < edgeDist(x2, y2) ? [x1, y1] : [x2, y2];
      tx = (foe.x + ex) / 2; ty = (foe.y + ey) / 2;
    }
    const dx = tx - me.x, dy = ty - me.y, d = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx) + rand(-lv.err, lv.err);
    const speed = clamp(d * 0.034 * rand(lv.lo, lv.hi), 7, MAX_SPEED);
    fire(me, Math.cos(ang) * speed, Math.sin(ang) * speed, 0, 0);
  }

  // ---------- Input ----------
  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  }

  function distToPen(p, x, y) {
    const [x1, y1, x2, y2] = ends(p);
    const dx = x2 - x1, dy = y2 - y1;
    const t = clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(x - (x1 + dx * t), y - (y1 + dy * t));
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (state !== "aim" || isCpu(turn) || paused) return;
    const p = pointer(e);
    if (distToPen(pens[turn], p.x, p.y) > R + 30) return;
    drag = { gx: p.x, gy: p.y, x: p.x, y: p.y };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => { if (!drag) return; const p = pointer(e); drag.x = p.x; drag.y = p.y; });
  canvas.addEventListener("pointerup", () => {
    if (!drag) return;
    const pen = pens[turn];
    const dx = drag.gx - drag.x, dy = drag.gy - drag.y, len = Math.hypot(dx, dy);
    let rx = drag.gx - pen.x, ry = drag.gy - pen.y;
    drag = null;
    if (len < 14) return;
    const rl = Math.hypot(rx, ry);
    if (rl > 40) { rx = (rx / rl) * 40; ry = (ry / rl) * 40; }
    const speed = (Math.min(len, MAX_PULL) / MAX_PULL) * MAX_SPEED;
    fire(pen, (dx / len) * speed, (dy / len) * speed, rx, ry);
  });
  canvas.addEventListener("pointercancel", () => { drag = null; });

  // ---------- Pen drawing (shared by the game and the shop previews) ----------
  function starPath(g, x, y, r) {
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r, an = -Math.PI / 2 + (i * Math.PI) / 5;
      g[i ? "lineTo" : "moveTo"](x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    g.closePath();
  }

  function drawPenShape(g, t, team) {
    const h = LEN / 2;
    g.lineJoin = "round"; g.lineCap = "round"; g.lineWidth = 3; g.strokeStyle = INK;
    g.fillStyle = t.body;
    g.beginPath(); g.roundRect(-h, -R, LEN - 28, 2 * R, 6); g.fill();
    g.shadowColor = "transparent"; g.shadowOffsetY = 0; g.stroke();
    g.fillStyle = t.cap;
    g.beginPath(); g.roundRect(-h, -R, 44, 2 * R, 6); g.fill(); g.stroke();
    g.fillStyle = team; g.fillRect(-h + 44, -R + 1.5, 7, 2 * R - 3);          // team colour band
    g.fillStyle = t.tip;
    g.beginPath(); g.moveTo(h - 28, -R + 1); g.lineTo(h, 0); g.lineTo(h - 28, R - 1); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = t.point;
    g.beginPath(); g.moveTo(h - 8, -2.5); g.lineTo(h, 0); g.lineTo(h - 8, 2.5); g.fill();
    g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-h + 58, -R + 5); g.lineTo(h - 38, -R + 5); g.stroke();
    if (t.fx === "shine") {
      g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-h + 58, R - 5); g.lineTo(h - 40, R - 5); g.stroke();
    }
    if (t.fx === "spark") {
      g.fillStyle = "#ffe14d"; g.strokeStyle = INK; g.lineWidth = 1.5;
      for (const x of [-h + 70, -h + 92]) { g.beginPath(); starPath(g, x, 0, 6); g.fill(); g.stroke(); }
      g.beginPath(); starPath(g, -h + 20, 0, 7); g.fill();
    }
  }

  function drawPen(p) {
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.a);
    const s = 1 - 0.4 * p.fall; ctx.scale(s, s); ctx.globalAlpha = 1 - 0.5 * p.fall;
    ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowOffsetY = 5;
    drawPenShape(ctx, p.t, TEAM[p.id]);
    ctx.restore();
  }

  function drawTurnMarker(p) {
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.a);
    ctx.strokeStyle = "#f2b500"; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.roundRect(-LEN / 2 - 10, -R - 10, LEN + 20, 2 * R + 20, 18); ctx.stroke();
    ctx.restore();
  }

  function drawAim() {
    const p = pens[turn];
    const dx = drag.gx - drag.x, dy = drag.gy - drag.y, len = Math.hypot(dx, dy);
    if (len < 4) return;
    const power = Math.min(len, MAX_PULL) / MAX_PULL, ux = dx / len, uy = dy / len;
    const L = 60 + power * 220, ex = p.x + ux * L, ey = p.y + uy * L;
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(31,42,68,.45)"; ctx.lineWidth = 3; ctx.setLineDash([2, 8]);
    ctx.beginPath(); ctx.moveTo(drag.x, drag.y); ctx.lineTo(drag.gx, drag.gy); ctx.stroke();
    ctx.setLineDash([]); ctx.strokeStyle = TEAM[turn]; ctx.lineWidth = 3 + power * 4;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ex, ey);
    ctx.moveTo(ex - ux * 16 - uy * 9, ey - uy * 16 + ux * 9); ctx.lineTo(ex, ey); ctx.lineTo(ex - ux * 16 + uy * 9, ey - uy * 16 - ux * 9);
    ctx.stroke();
    ctx.restore();
  }

  function drawFx() {
    for (const q of fx) {
      ctx.globalAlpha = Math.max(0, q.life / q.max); ctx.fillStyle = q.c;
      if (q.kind === "star") {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot + q.life * 0.1);
        ctx.beginPath(); starPath(ctx, 0, 0, q.r); ctx.fill(); ctx.restore();
      } else { ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.3); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.save();
    if (shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));
    ctx.drawImage(board, 0, 0, W, H);
    if (state === "aim" && !isCpu(turn)) drawTurnMarker(pens[turn]);
    pens.forEach(drawPen);
    drawFx();
    if (drag && state === "aim") drawAim();
    ctx.restore();
  }

  // ---------- Shop ----------
  let tab = "pens";
  function shopMsg(t) { $("shopMsg").textContent = t; }

  function renderShop() {
    updateCoins();
    document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    const grid = $("shopGrid"); grid.textContent = "";
    const isPen = tab === "pens", ownedList = isPen ? save.owned : save.arenas;
    (isPen ? PENS : THEMES).forEach((t) => {
      const owned = ownedList.includes(t.id), eq = (isPen ? save.equipped : save.arena) === t.id;
      const card = document.createElement("article");
      card.className = "card" + (eq ? " equipped" : "");

      const cv = document.createElement("canvas"); cv.width = 300; cv.height = isPen ? 76 : 188;
      const g = cv.getContext("2d");
      if (isPen) { g.translate(150, 38); g.rotate(-0.14); drawPenShape(g, t, TEAM[0]); }
      else { g.scale(300 / W, 300 / W); drawBoard(g, t); }
      card.appendChild(cv);

      const h = document.createElement("h3"); h.textContent = t.name; card.appendChild(h);
      const p = document.createElement("p"); p.textContent = t.desc; card.appendChild(p);

      if (isPen) {
        const stats = document.createElement("div"); stats.className = "stats";
        ["Power", "Weight", "Spin"].forEach((label, i) => {
          const row = document.createElement("div"); row.className = "stat";
          const l = document.createElement("span"); l.textContent = label; row.appendChild(l);
          const pips = document.createElement("span"); pips.className = "pips";
          for (let k = 0; k < 5; k++) { const pip = document.createElement("i"); if (k < t.stat[i]) pip.className = "on"; pips.appendChild(pip); }
          row.appendChild(pips); stats.appendChild(row);
        });
        card.appendChild(stats);
      }

      const equip = () => { if (isPen) save.equipped = t.id; else { save.arena = t.id; renderBoard(); } persist(); };
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "small";
      if (eq) { btn.textContent = "Equipped"; btn.disabled = true; }
      else if (owned) { btn.textContent = "Equip"; btn.addEventListener("click", () => { equip(); Snd.click(); shopMsg(`${t.name} equipped.`); renderShop(); }); }
      else {
        btn.textContent = `Buy for ${t.price}`;
        if (save.coins < t.price) btn.classList.add("locked");
        btn.addEventListener("click", () => {
          if (save.coins < t.price) { shopMsg(`You need ${t.price - save.coins} more coins for ${t.name}.`); Snd.lose(); return; }
          save.coins -= t.price; ownedList.push(t.id); equip(); Snd.coin();
          shopMsg(`${t.name} unlocked and equipped!`); renderShop();
        });
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function openShop() {
    claim(); Snd.click();
    shopMsg("Win matches against the computer to earn coins.");
    renderShop(); shop.classList.remove("hidden"); shop.scrollTop = 0;
  }
  function closeShop() { Snd.click(); shop.classList.add("hidden"); }
  function openHelp() { Snd.click(); help.classList.remove("hidden"); }
  function closeHelp() { Snd.click(); help.classList.add("hidden"); if (!save.seenHelp) { save.seenHelp = true; persist(); } }

  // ---------- Coins, pause, UI sync ----------
  function updatePending() {
    const n = save.pending, label = `Claim ${n} coins`;
    $("claimBtn").textContent = label; $("menuClaim").textContent = label;
    $("claimBtn").classList.toggle("hidden", n <= 0);
    $("menuClaim").classList.toggle("hidden", n <= 0);
    updateCoins();
  }

  function claim() {
    const n = save.pending;
    if (n <= 0) return;
    save.coins += n; save.pending = 0; persist(); updatePending(); Snd.claim();
    if (!endScreen.classList.contains("hidden")) $("endCoins").textContent = `+${n} coins claimed! You have ${save.coins}.`;
    document.querySelectorAll(".wallet").forEach((w) => { w.classList.remove("pulse"); void w.offsetWidth; w.classList.add("pulse"); });
  }

  function syncUi() { $("pauseBtn").disabled = !(state === "aim" || state === "moving" || state === "roundover"); }

  function setPause(v) {
    if (v === paused) return;
    if (v && !(state === "aim" || state === "moving" || state === "roundover")) return;
    paused = v; drag = null;
    $("pause").classList.toggle("hidden", !v);
    Music.duck(v ? 0.05 : 0.16);
    Snd.click();
  }

  // ---------- Buttons ----------
  function refreshButtons() {
    document.querySelectorAll("[data-diff]").forEach((b) => b.classList.toggle("on", b.dataset.diff === save.diff));
    document.querySelectorAll("[data-toggle=sound]").forEach((b) => { b.textContent = save.muted ? "Sound off" : "Sound on"; });
    document.querySelectorAll("[data-toggle=music]").forEach((b) => { b.textContent = save.noMusic ? "Music off" : "Music on"; });
  }

  document.querySelectorAll("[data-mode]").forEach((btn) => btn.addEventListener("click", () => { Snd.click(); start(btn.dataset.mode); }));
  document.querySelectorAll("[data-diff]").forEach((btn) => btn.addEventListener("click", () => { save.diff = btn.dataset.diff; persist(); Snd.click(); refreshButtons(); }));
  document.querySelectorAll("[data-tab]").forEach((btn) => btn.addEventListener("click", () => { tab = btn.dataset.tab; Snd.click(); renderShop(); }));
  document.querySelectorAll("[data-toggle=sound]").forEach((b) => b.addEventListener("click", () => { save.muted = !save.muted; persist(); refreshButtons(); Snd.click(); }));
  document.querySelectorAll("[data-toggle=music]").forEach((b) => b.addEventListener("click", () => {
    save.noMusic = !save.noMusic; persist(); refreshButtons();
    if (save.noMusic) Music.stop(); else { Snd.init(); Music.start(); }
  }));
  $("againBtn").addEventListener("click", () => { Snd.click(); start(mode); });
  $("endMenuBtn").addEventListener("click", () => { Snd.click(); toMenu(); });
  $("menuBtn").addEventListener("click", () => { Snd.click(); toMenu(); });
  $("pauseMenuBtn").addEventListener("click", () => { Snd.click(); toMenu(); });
  $("restartBtn").addEventListener("click", () => { Snd.click(); start(mode); });
  $("resumeBtn").addEventListener("click", () => setPause(false));
  $("pauseBtn").addEventListener("click", () => setPause(true));
  $("claimBtn").addEventListener("click", claim);
  $("menuClaim").addEventListener("click", claim);
  $("shopBtn").addEventListener("click", openShop);
  $("shopClose").addEventListener("click", closeShop);
  $("helpBtn").addEventListener("click", openHelp);
  $("pauseHelpBtn").addEventListener("click", openHelp);
  $("helpClose").addEventListener("click", closeHelp);

  // Save code: move your progress to another phone or PC
  $("exportBtn").addEventListener("click", () => {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(save))));
    const done = () => shopMsg("Save code copied. On your other device, tap Load save code and paste it.");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done).catch(() => window.prompt("Copy your save code:", code));
    else window.prompt("Copy your save code:", code);
  });
  $("importBtn").addEventListener("click", () => {
    const code = window.prompt("Paste your save code:");
    if (!code) return;
    try {
      const d = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
      if (typeof d.coins !== "number" || !Array.isArray(d.owned)) throw new Error("bad");
      Object.assign(save, d); sanitize(); persist(); renderBoard(); refreshButtons(); updatePending(); renderShop();
      shopMsg("Progress loaded!");
    } catch (e) { shopMsg("That save code is not valid. Copy it again from your other device."); }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" && e.key !== "p" && e.key !== "P") return;
    if (!help.classList.contains("hidden")) closeHelp();
    else if (!shop.classList.contains("hidden")) closeShop();
    else setPause(!paused);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { setPause(true); if (Snd.ctx) Snd.ctx.suspend(); }
    else if (Snd.ctx) Snd.ctx.resume();
  });
  window.addEventListener("pagehide", persist);
  // rotating the phone: cancel any half-finished drag so a flick cannot misfire
  ["resize", "orientationchange"].forEach((ev) => window.addEventListener(ev, () => { drag = null; }));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});   // ask the browser not to wipe the save

  refreshButtons(); updatePending(); syncUi();
  if (!save.seenHelp) setTimeout(openHelp, 400);

  // ---------- Loop (fixed 60 steps per second on any screen) ----------
  const FRAME = 1000 / 60;
  let last = performance.now(), acc = 0;
  function loop(now) {
    acc += Math.min(now - last, 100); last = now;
    if (paused) acc = 0;
    while (acc >= FRAME) { step(); updateFx(); acc -= FRAME; }
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();