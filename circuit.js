// Living circuit board behind the hero.
// Copper traces sit dim; signals travel along them, light up near your cursor, and burst when you click.
(() => {
  const hero = document.querySelector(".hero");
  const canvas = document.getElementById("circuit");
  if (!hero || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduce = document.documentElement.classList.contains("reduced");
  console.info("[circuit] " + (reduce ? "reduced motion is ON, showing a still board (add ?motion=on to the URL to see it move)" : "running"));
  const RGB = "134,180,224";            // keep in sync with --accent
  const GRID = 44;
  const TAIL = 120, STEPS = 12, GLOW_RADIUS = 170;
  // directions in circular order, so +1 / -1 is a 45 degree turn
  const DIRS = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];

  let W = 0, H = 0, dpr = 1, paths = [], pulses = [], ripples = [];
  let raf = 0, last = 0, nextSpawn = 0, onScreen = true;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, g: 0, on: false };
  const rand = (a, b) => a + Math.random() * (b - a);

  function build() {
    paths = []; pulses = []; ripples = [];
    const cols = Math.floor(W / GRID), rows = Math.floor(H / GRID);
    if (cols < 3 || rows < 3) return;
    const count = Math.round((cols * rows) / (W < 700 ? 14 : 8));
    for (let n = 0; n < count; n++) {
      let gx = Math.floor(Math.random() * (cols + 1));
      let gy = Math.floor(Math.random() * (rows + 1));
      let di = Math.floor(Math.random() * 8);
      const pts = [[gx * GRID, gy * GRID]];
      const segs = Math.floor(rand(3, 8));
      for (let s = 0; s < segs; s++) {
        const len = Math.floor(rand(1, 4));
        const nx = gx + DIRS[di][0] * len, ny = gy + DIRS[di][1] * len;
        if (nx < 0 || ny < 0 || nx > cols || ny > rows) break;
        gx = nx; gy = ny;
        pts.push([gx * GRID, gy * GRID]);
        di = (di + (Math.random() < 0.5 ? 1 : 7)) % 8;
      }
      if (pts.length < 2) continue;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      }
      paths.push({ pts, cum, total: cum[cum.length - 1] });
    }
  }

  function pointAt(p, d) {
    if (d < 0 || d > p.total) return null;
    let i = 1;
    while (i < p.cum.length - 1 && p.cum[i] < d) i++;
    const t = (d - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1] || 1);
    const a = p.pts[i - 1], b = p.pts[i];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  const spawn = (p, d, dir) => { if (pulses.length < 40) pulses.push({ p, d, dir, speed: rand(170, 300), hit: false }); };

  function spawnRandom() {
    if (!paths.length || pulses.length > 22) return;
    const p = paths[(Math.random() * paths.length) | 0];
    const dir = Math.random() < 0.5 ? 1 : -1;
    spawn(p, dir > 0 ? 0 : p.total, dir);
  }

  function burst(x, y) {
    const near = [];
    for (const p of paths) {
      for (let i = 0; i < p.pts.length; i++) {
        near.push({ p, i, dist: Math.hypot(p.pts[i][0] - x, p.pts[i][1] - y) });
      }
    }
    near.sort((a, b) => a.dist - b.dist);
    const used = new Set();
    for (const n of near) {
      if (used.size >= 4) break;
      if (used.has(n.p) || n.dist > 260) continue;
      used.add(n.p);
      spawn(n.p, n.p.cum[n.i], 1);
      spawn(n.p, n.p.cum[n.i], -1);
    }
    ripples.push({ x, y, t: 0 });
  }

  function step(dt) {
    for (const u of pulses) {
      u.d += (u.dir * u.speed * dt) / 1000;
      if (!u.hit && (u.d < 0 || u.d > u.p.total)) {
        u.hit = true;
        const e = u.p.pts[u.dir > 0 ? u.p.pts.length - 1 : 0];
        ripples.push({ x: e[0], y: e[1], t: 0 });
      }
    }
    pulses = pulses.filter(u => !(u.hit && (u.dir > 0 ? u.d > u.p.total + TAIL : u.d < -TAIL)));
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt / 90);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt / 90);
    pointer.g += ((pointer.on ? 1 : 0) - pointer.g) * Math.min(1, dt / 220);
    for (const r of ripples) r.t += dt;
    ripples = ripples.filter(r => r.t < 700);
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    // dim traces, one batched stroke
    ctx.strokeStyle = `rgba(${RGB},.24)`; ctx.lineWidth = 1.6; ctx.beginPath();
    for (const p of paths) {
      ctx.moveTo(p.pts[0][0], p.pts[0][1]);
      for (let i = 1; i < p.pts.length; i++) ctx.lineTo(p.pts[i][0], p.pts[i][1]);
    }
    ctx.stroke();

    // vias at both ends of each trace
    ctx.strokeStyle = `rgba(${RGB},.4)`; ctx.beginPath();
    for (const p of paths) {
      for (const e of [p.pts[0], p.pts[p.pts.length - 1]]) { ctx.moveTo(e[0] + 3, e[1]); ctx.arc(e[0], e[1], 3, 0, 6.2832); }
    }
    ctx.stroke();

    // traces near the cursor light up
    if (pointer.g > 0.01) {
      ctx.lineWidth = 2;
      for (const p of paths) {
        for (let i = 1; i < p.pts.length; i++) {
          const a = p.pts[i - 1], b = p.pts[i];
          const d = Math.hypot((a[0] + b[0]) / 2 - pointer.sx, (a[1] + b[1]) / 2 - pointer.sy);
          if (d < GLOW_RADIUS) {
            ctx.strokeStyle = `rgba(${RGB},${((1 - d / GLOW_RADIUS) * 0.6 * pointer.g).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          }
        }
      }
    }

    // travelling signals
    const stepLen = TAIL / STEPS;
    for (const u of pulses) {
      let prev = pointAt(u.p, u.d);
      const head = prev;
      ctx.lineWidth = 2.2;
      for (let k = 1; k <= STEPS; k++) {
        const cur = pointAt(u.p, u.d - u.dir * k * stepLen);
        if (prev && cur) {
          ctx.strokeStyle = `rgba(${RGB},${((1 - k / STEPS) * 0.9).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(cur[0], cur[1]); ctx.stroke();
        }
        prev = cur;
      }
      if (head) {
        ctx.fillStyle = `rgba(${RGB},.3)`; ctx.beginPath(); ctx.arc(head[0], head[1], 9, 0, 6.2832); ctx.fill();
        ctx.fillStyle = "#e7f1fb"; ctx.beginPath(); ctx.arc(head[0], head[1], 2.4, 0, 6.2832); ctx.fill();
      }
    }

    // ripples where signals land
    ctx.lineWidth = 1.5;
    for (const r of ripples) {
      const k = r.t / 700;
      ctx.strokeStyle = `rgba(${RGB},${((1 - k) * 0.6).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(r.x, r.y, 3 + k * 22, 0, 6.2832); ctx.stroke();
    }
  }

  function frame(ts) {
    raf = 0;
    if (!onScreen || document.hidden) return;
    const dt = Math.min(50, ts - (last || ts));
    last = ts;
    nextSpawn -= dt;
    if (nextSpawn <= 0) { spawnRandom(); nextSpawn = rand(200, 460); }
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && !reduce && onScreen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

  function resize() {
    const r = hero.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    build(); draw();
  }

  let t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(resize, 120); }).observe(hero);
  resize();

  if (reduce) return; // static board only

  hero.addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    if (!pointer.on && pointer.g < 0.02) { pointer.sx = pointer.x; pointer.sy = pointer.y; }
    pointer.on = true;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { pointer.on = false; });
  hero.addEventListener("pointerdown", e => {
    if (e.target.closest("a, button, summary")) return;
    const r = canvas.getBoundingClientRect();
    burst(e.clientX - r.left, e.clientY - r.top);
  });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) start(); }).observe(hero);
  document.addEventListener("visibilitychange", start);
  for (let k = 0; k < 4; k++) spawnRandom(); // start with some signals already running
  start();
})();