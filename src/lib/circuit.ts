/* Living circuit board behind the hero.
   Performance: the static traces are drawn ONCE into an offscreen canvas and blitted each frame, only the
   moving signals and the few traces near the cursor are stroked live, the loop sleeps when the hero is off
   screen, and the bottom fade is baked into the canvas (no CSS mask on an animating canvas).
   Returns a cleanup function. */
const RGB = "134,180,224";            // keep in sync with --accent
const GRID = 44, TAIL = 120, STEPS = 8, GLOW_RADIUS = 170, GLOW2 = GLOW_RADIUS * GLOW_RADIUS;
// directions in circular order, so +1 / -1 is a 45 degree turn
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Pt = [number, number];
type Path = { pts: Pt[]; cum: number[]; total: number };
type Pulse = { p: Path; d: number; dir: 1 | -1; speed: number; hit: boolean };
type Ripple = { x: number; y: number; t: number };

export function startCircuit(canvas: HTMLCanvasElement, reduce: boolean): () => void {
  const hero = canvas.closest<HTMLElement>(".hero");
  const ctx = canvas.getContext("2d");
  if (!hero || !ctx) return () => {};
  const g = ctx;

  let W = 0, H = 0, dpr = 1, paths: Path[] = [], segs: number[][] = [], pulses: Pulse[] = [], ripples: Ripple[] = [];
  let base: HTMLCanvasElement | null = null, mask: CanvasGradient | null = null;
  let raf = 0, last = 0, nextSpawn = 0, onScreen = true, resizeT = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, g: 0, on: false };

  function build() {
    paths = []; segs = []; pulses = []; ripples = [];
    const cols = Math.floor(W / GRID), rows = Math.floor(H / GRID);
    if (cols < 3 || rows < 3) return;
    const count = Math.round((cols * rows) / (W < 700 ? 14 : 8));
    for (let n = 0; n < count; n++) {
      let gx = Math.floor(Math.random() * (cols + 1)), gy = Math.floor(Math.random() * (rows + 1));
      let di = Math.floor(Math.random() * 8);
      const pts: Pt[] = [[gx * GRID, gy * GRID]], nSeg = Math.floor(rand(3, 8));
      for (let s = 0; s < nSeg; s++) {
        const len = Math.floor(rand(1, 4));
        const nx = gx + DIRS[di][0] * len, ny = gy + DIRS[di][1] * len;
        if (nx < 0 || ny < 0 || nx > cols || ny > rows) break;
        gx = nx; gy = ny; pts.push([gx * GRID, gy * GRID]);
        di = (di + (Math.random() < 0.5 ? 1 : 7)) % 8;
      }
      if (pts.length < 2) continue;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
        segs.push([a[0], a[1], b[0], b[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      }
      paths.push({ pts, cum, total: cum[cum.length - 1] });
    }
    // static layer: dim traces + vias, drawn once
    base = document.createElement("canvas");
    base.width = canvas.width; base.height = canvas.height;
    const b = base.getContext("2d");
    if (b) {
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.lineCap = "round"; b.lineJoin = "round";
      b.strokeStyle = `rgba(${RGB},.24)`; b.lineWidth = 1.6; b.beginPath();
      for (const p of paths) { b.moveTo(p.pts[0][0], p.pts[0][1]); for (let i = 1; i < p.pts.length; i++) b.lineTo(p.pts[i][0], p.pts[i][1]); }
      b.stroke();
      b.strokeStyle = `rgba(${RGB},.4)`; b.beginPath();
      for (const p of paths) for (const e of [p.pts[0], p.pts[p.pts.length - 1]]) { b.moveTo(e[0] + 3, e[1]); b.arc(e[0], e[1], 3, 0, 6.2832); }
      b.stroke();
    }
    mask = g.createLinearGradient(0, 0, 0, H);
    mask.addColorStop(0, "rgba(0,0,0,1)"); mask.addColorStop(0.6, "rgba(0,0,0,1)"); mask.addColorStop(1, "rgba(0,0,0,0)");
  }

  function pointAt(p: Path, d: number): Pt | null {
    if (d < 0 || d > p.total) return null;
    let i = 1;
    while (i < p.cum.length - 1 && p.cum[i] < d) i++;
    const t = (d - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1] || 1), a = p.pts[i - 1], b = p.pts[i];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  const spawn = (p: Path, d: number, dir: 1 | -1) => { if (pulses.length < 40) pulses.push({ p, d, dir, speed: rand(170, 300), hit: false }); };
  function spawnRandom() {
    if (!paths.length || pulses.length > 22) return;
    const p = paths[(Math.random() * paths.length) | 0], dir = Math.random() < 0.5 ? 1 : -1;
    spawn(p, dir > 0 ? 0 : p.total, dir);
  }
  function burst(x: number, y: number) {
    const near: { p: Path; i: number; dist: number }[] = [];
    for (const p of paths) for (let i = 0; i < p.pts.length; i++) near.push({ p, i, dist: Math.hypot(p.pts[i][0] - x, p.pts[i][1] - y) });
    near.sort((a, b) => a.dist - b.dist);
    const used = new Set<Path>();
    for (const n of near) {
      if (used.size >= 4) break;
      if (used.has(n.p) || n.dist > 260) continue;
      used.add(n.p); spawn(n.p, n.p.cum[n.i], 1); spawn(n.p, n.p.cum[n.i], -1);
    }
    ripples.push({ x, y, t: 0 });
  }

  function step(dt: number) {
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
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (base) g.drawImage(base, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineCap = "round"; g.lineJoin = "round";

    if (pointer.g > 0.01) {                         // traces near the cursor light up
      g.lineWidth = 2;
      for (const s of segs) {
        const dx = s[4] - pointer.sx, dy = s[5] - pointer.sy, d2 = dx * dx + dy * dy;
        if (d2 < GLOW2) {
          g.strokeStyle = `rgba(${RGB},${((1 - Math.sqrt(d2) / GLOW_RADIUS) * 0.6 * pointer.g).toFixed(3)})`;
          g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke();
        }
      }
    }

    const stepLen = TAIL / STEPS;                    // travelling signals
    for (const u of pulses) {
      let prev = pointAt(u.p, u.d);
      const head = prev;
      g.lineWidth = 2.2;
      for (let k = 1; k <= STEPS; k++) {
        const cur = pointAt(u.p, u.d - u.dir * k * stepLen);
        if (prev && cur) {
          g.strokeStyle = `rgba(${RGB},${((1 - k / STEPS) * 0.9).toFixed(3)})`;
          g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(cur[0], cur[1]); g.stroke();
        }
        prev = cur;
      }
      if (head) {
        g.fillStyle = `rgba(${RGB},.3)`; g.beginPath(); g.arc(head[0], head[1], 9, 0, 6.2832); g.fill();
        g.fillStyle = "#e7f1fb"; g.beginPath(); g.arc(head[0], head[1], 2.4, 0, 6.2832); g.fill();
      }
    }

    g.lineWidth = 1.5;                               // ripples where signals land
    for (const r of ripples) {
      const k = r.t / 700;
      g.strokeStyle = `rgba(${RGB},${((1 - k) * 0.6).toFixed(3)})`;
      g.beginPath(); g.arc(r.x, r.y, 3 + k * 22, 0, 6.2832); g.stroke();
    }

    if (mask) {                                      // fade the bottom edge into the page
      g.globalCompositeOperation = "destination-in"; g.fillStyle = mask; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "source-over";
    }
  }

  function frame(ts: number) {
    raf = 0;
    if (!onScreen || document.hidden) return;
    const dt = Math.min(50, ts - (last || ts)); last = ts;
    nextSpawn -= dt;
    if (nextSpawn <= 0) { spawnRandom(); nextSpawn = rand(200, 460); }
    step(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && !reduce && onScreen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

  function resize() {
    const r = hero!.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    build(); draw();
  }

  const ro = new ResizeObserver(() => { clearTimeout(resizeT); resizeT = window.setTimeout(resize, 120); });
  ro.observe(hero);
  resize();
  console.info("[circuit] " + (reduce ? "reduced motion is ON, showing a still board (add ?motion=on to the URL to see it move)" : "running"));
  if (reduce) return () => { ro.disconnect(); clearTimeout(resizeT); };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    if (!pointer.on && pointer.g < 0.02) { pointer.sx = pointer.x; pointer.sy = pointer.y; }
    pointer.on = true;
  };
  const onLeave = () => { pointer.on = false; };
  const onDown = (e: PointerEvent) => {
    if ((e.target as Element).closest("a, button, summary")) return;
    const r = canvas.getBoundingClientRect();
    burst(e.clientX - r.left, e.clientY - r.top);
  };
  hero.addEventListener("pointermove", onMove, { passive: true });
  hero.addEventListener("pointerleave", onLeave);
  hero.addEventListener("pointerdown", onDown);
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) start(); });
  io.observe(hero);
  document.addEventListener("visibilitychange", start);
  for (let k = 0; k < 4; k++) spawnRandom();
  start();

  return () => {
    cancelAnimationFrame(raf); raf = 0; clearTimeout(resizeT);
    ro.disconnect(); io.disconnect();
    hero.removeEventListener("pointermove", onMove); hero.removeEventListener("pointerleave", onLeave); hero.removeEventListener("pointerdown", onDown);
    document.removeEventListener("visibilitychange", start);
  };
}
