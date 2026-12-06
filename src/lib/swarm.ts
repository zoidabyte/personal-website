/* SwarmBuilder
   A fake multiplayer design-tool overlay. Small coloured cursors with name tags fly in on curved paths and
   "work" on each target element in a different way, then the real element snaps into place and the cursors leave.

   Six behaviours, picked per target (never the same one twice in a row for a cursor):
     drag     drag-select a box from corner to corner
     resize   grab a corner handle and stretch a small box to full size (live W x H label)
     move     drag a box into place; pink alignment guides appear as it locks on
     type     I-beam cursor types lines of text into the box
     trace    pen tool traces the outline around the element
     comment  drops a comment pin with a short note
   Plus three "real" modes that drive the actual page through the onWork callback:
     type     on elements marked data-typewriter, the real text is typed out letter by letter
     move     on elements marked data-reorder (+ data-dy), the real element is dragged into place
     line     (data-swarm-action="line") a pen draws a long line from top to bottom

   Everything is drawn on ONE fixed canvas (pointer-events: none), so the DOM is never touched except for the
   single attribute the caller sets in onSnap(). Cursors are capped, the loop stops itself when nothing is on
   screen, and positions are stored in page space so cursors stay attached to the page while Lenis glides.

   const swarm = new SwarmBuilder({ canvas });
   await swarm.run(elements, { cursors: 8, onSnap: (el) => el.setAttribute("data-built", "") });
   swarm.destroy();
*/
const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: readonly T[]) => list[(Math.random() * list.length) | 0];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeInCubic = (t: number) => t * t * t;

const P_ARROW = new Path2D("M0 0 L0 16 L4.2 12.2 L7.2 18.8 L9.9 17.6 L6.9 11.2 L12.5 11.2 Z");
const P_IBEAM = new Path2D("M-3.5 -9 H3.5 M-3.5 9 H3.5 M0 -9 V9");
const P_RESIZE = new Path2D("M-8 -8 L-1.5 -8 L-8 -1.5 Z M8 8 L1.5 8 L8 1.5 Z M-5 -5 L5 5");
const P_PEN = new Path2D("M0 0 L2 -6 L9 -13 L12 -10 L5 -3 Z");
const P_MOVE = new Path2D("M0 -10 L3.5 -5.5 H-3.5 Z M0 10 L3.5 5.5 H-3.5 Z M-10 0 L-5.5 -3.5 V3.5 Z M10 0 L5.5 -3.5 V3.5 Z M0 -6 V6 M-6 0 H6");

const NAMES = ["Python", "ESP32", "React", "OpenCV", "Arduino", "Vite", "Flask", "Firebase", "Unity", "Blender",
  "C++", "Lua", "Pi OS", "Tinkercad", "Vercel", "Resend", "Lidar", "Servo", "Sensors", "Canva"];
const COLORS = ["#86b4e0", "#7ad3c4", "#b7a5f5", "#f4a9bd", "#f2c879", "#9bd98f", "#6fb6ff", "#ff9f80"];
const NOTES = ["looks good", "ship it", "nice", "clean", "love this", "adding this", "solid", "so smooth"];
const GUIDE = "255,110,170";

export type SwarmAction = "drag" | "resize" | "move" | "type" | "trace" | "comment" | "line";
const RANDOM_ACTIONS: SwarmAction[] = ["drag", "resize", "move", "type", "trace", "comment"];   // "line" is only used when asked for
type Tool = "arrow" | "ibeam" | "resize" | "move" | "pen";
const TOOL: Record<SwarmAction, Tool> = { drag: "arrow", resize: "resize", move: "move", type: "ibeam", trace: "arrow", comment: "arrow", line: "pen" };

type Vec = { x: number; y: number };
type Rect = { x: number; y: number; w: number; h: number };
export type SnapInfo = { instant: boolean };
/** Lets the caller drive the real page during an action. e is the eased progress (0..1).
    "peek" must have no side effects; for "type" it returns the caret position in viewport coordinates. */
export type WorkFn = (el: HTMLElement, action: SwarmAction, e: number, phase: "peek" | "start" | "tick" | "end") => Vec | void;
export type RunOptions = {
  cursors: number; stagger: [number, number]; hop: [number, number]; delay: number; actions: SwarmAction[];
  onSnap: (el: HTMLElement, info: SnapInfo) => void; onWork?: WorkFn;
};
type Job = { left: number; resolve: () => void };
type Pin = { t: number; text: string; color: string };
type Box = {
  x: number; y: number; w: number; h: number; alpha: number; done: boolean; fadeAt: number; grow: number;
  handles: boolean; trace: number; lines: number[]; lineW: number[]; guides: Rect | null; pin: Pin | null; hidden: boolean;
};
type State = "wait" | "fly" | "draw" | "hold" | "idle" | "gone";
type Cursor = {
  name: string; color: string; x: number; y: number; queue: HTMLElement[]; o: RunOptions; job: Job;
  state: State; t0: number; dur: number; el: HTMLElement | null; box: Box | null; rect: Rect;
  worked: boolean; wandered: boolean; exiting: boolean; seed: number;
  p0: Vec; p1: Vec; c1: Vec; c2: Vec; nx: number; ny: number; amp: number;
  action: SwarmAction; last: SwarmAction | null; tool: Tool; inner: Rect; ghost: Vec; note: string; work: number; real: boolean; dy: number;
};

export type SwarmOptions = {
  canvas: HTMLCanvasElement;
  accentRGB?: string; ink?: string; surface?: string; maxCursors?: number; scaleFrom?: number;
  names?: string[]; colors?: string[]; getScroll?: () => number;
};

/** Point at distance d along the outline of a rect, clockwise from the top-left corner. */
function perimeterPoint(r: Rect, d: number): Vec {
  if (d <= r.w) return { x: r.x + d, y: r.y };
  d -= r.w; if (d <= r.h) return { x: r.x + r.w, y: r.y + d };
  d -= r.h; if (d <= r.w) return { x: r.x + r.w - d, y: r.y + r.h };
  d -= r.w; return { x: r.x, y: r.y + r.h - Math.min(d, r.h) };
}

export class SwarmBuilder {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private rgb: string; private ink: string; private surface: string;
  private max: number; private scaleFrom: number;
  private names: string[]; private colors: string[];
  private getScroll: () => number;
  private cursors: Cursor[] = []; private boxes: Box[] = [];
  private raf = 0; private nameIdx = (Math.random() * 20) | 0;
  private textW = new Map<string, number>();
  private w = 0; private h = 0; private dpr = 1;

  constructor(o: SwarmOptions) {
    this.canvas = o.canvas;
    const ctx = o.canvas.getContext("2d");
    if (!ctx) throw new Error("SwarmBuilder: 2d canvas not available");
    this.ctx = ctx;
    this.rgb = o.accentRGB ?? "134,180,224";
    this.ink = o.ink ?? "#0a1118";
    this.surface = o.surface ?? "#0f141a";
    this.max = o.maxCursors ?? 20;
    this.scaleFrom = o.scaleFrom ?? 0.96;   // targets sit at this scale until they snap in
    this.names = o.names ?? NAMES;
    this.colors = o.colors ?? COLORS;
    this.getScroll = o.getScroll ?? (() => window.scrollY);
    addEventListener("resize", this.resize);
    this.resize();
  }

  destroy() {
    removeEventListener("resize", this.resize);
    cancelAnimationFrame(this.raf); this.raf = 0;
    this.cursors = []; this.boxes = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private resize = () => {
    this.w = innerWidth; this.h = innerHeight;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
  };

  /** Start a build. Resolves when every target has snapped and every cursor has left. */
  run(targets: HTMLElement[], opts: Partial<RunOptions> & Pick<RunOptions, "onSnap">): Promise<void> {
    const o: RunOptions = { cursors: 8, stagger: [40, 70], hop: [380, 720], delay: 0, actions: RANDOM_ACTIONS, ...opts };
    const n = Math.min(o.cursors, this.max - this.cursors.length);
    return new Promise<void>(resolve => {
      if (n <= 0) { targets.forEach(el => o.onSnap(el, { instant: false })); resolve(); return; }
      const job: Job = { left: n, resolve };
      const queues: HTMLElement[][] = Array.from({ length: n }, () => []);
      targets.forEach((el, i) => queues[i % n].push(el));
      let t = performance.now() + o.delay;
      for (let i = 0; i < n; i++) {
        t += rand(o.stagger[0], o.stagger[1]);
        this.cursors.push(this.makeCursor(queues[i], o, job, t));
      }
      this.start();
    });
  }

  /** Finish everything right now: snap all pending targets and send the cursors away. */
  skip() {
    const now = performance.now();
    for (const c of this.cursors) {
      if (c.el) c.o.onSnap(c.el, { instant: true });
      c.queue.forEach(el => c.o.onSnap(el, { instant: true }));
      c.queue.length = 0; c.el = null; c.box = null;
      this.exit(c, now, 380);
    }
    for (const b of this.boxes) if (!b.fadeAt) b.fadeAt = now;
    this.start();
  }

  private makeCursor(queue: HTMLElement[], o: RunOptions, job: Job, startAt: number): Cursor {
    const sy = this.getScroll(), p = this.offscreen(), zero = { x: 0, y: 0 }, zr = { x: 0, y: 0, w: 0, h: 0 };
    return {
      name: this.names[this.nameIdx++ % this.names.length], color: this.colors[this.nameIdx % this.colors.length],
      x: p.x, y: p.y + sy, queue, o, job, state: "wait", t0: startAt, dur: 0, el: null, box: null, rect: zr,
      worked: false, wandered: false, exiting: false, seed: Math.random() * TAU,
      p0: zero, p1: zero, c1: zero, c2: zero, nx: 0, ny: 0, amp: 0,
      action: "drag", last: null, tool: "arrow", inner: zr, ghost: zero, note: "", work: 0, real: false, dy: 0,
    };
  }

  private offscreen(): Vec {
    const m = 70, side = (Math.random() * 4) | 0;
    if (side === 0) return { x: rand(0, this.w), y: -m };
    if (side === 1) return { x: this.w + m, y: rand(0, this.h) };
    if (side === 2) return { x: rand(0, this.w), y: this.h + m };
    return { x: -m, y: rand(0, this.h) };
  }

  private measure(el: HTMLElement): Rect {
    const r = el.getBoundingClientRect();
    // targets sit slightly scaled down until they snap in, so grow the box back to the final size
    const s = el.hasAttribute("data-built") || el.getAttribute("data-swarm-action") === "line" ? 1 : 1 / this.scaleFrom;
    const w = r.width * s, h = r.height * s;
    return { x: r.left + r.width / 2 - w / 2, y: r.top + r.height / 2 - h / 2 + this.getScroll(), w, h };
  }

  private fly(c: Cursor, to: Vec, dur: number, now: number) {
    const dx = to.x - c.x, dy = to.y - c.y, dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist, ny = dx / dist, bend = dist * rand(0.15, 0.4) * (Math.random() < 0.5 ? -1 : 1);
    c.p0 = { x: c.x, y: c.y }; c.p1 = to;
    c.c1 = { x: c.x + dx * 0.3 + nx * bend, y: c.y + dy * 0.3 + ny * bend };
    c.c2 = { x: c.x + dx * 0.75 + nx * bend * 0.5, y: c.y + dy * 0.75 + ny * bend * 0.5 };
    c.nx = nx; c.ny = ny; c.amp = clamp(dist * 0.02, 2, 9);
    c.state = "fly"; c.t0 = now; c.dur = dur; c.exiting = false; c.tool = "arrow";
  }

  private exit(c: Cursor, now: number, dur?: number) {
    const p = this.offscreen(), sy = this.getScroll();
    this.fly(c, { x: p.x, y: p.y + sy }, dur ?? rand(700, 1000), now);
    c.exiting = true;
  }

  private newBox(): Box {
    return { x: 0, y: 0, w: 0, h: 0, alpha: 0, done: false, fadeAt: 0, grow: 0, handles: false, trace: 1, lines: [], lineW: [], guides: null, pin: null, hidden: false };
  }

  private next(c: Cursor, now: number) {
    while (c.queue.length) {
      const el = c.queue.shift() as HTMLElement, r = this.measure(el);
      if (r.w < 2 || r.h < 2) { c.o.onSnap(el, { instant: true }); continue; }   // hidden element
      c.el = el; c.worked = true; c.rect = r;

      const forcedRaw = el.getAttribute("data-swarm-action") as SwarmAction | null;
      const forced = forcedRaw && (forcedRaw === "line" || RANDOM_ACTIONS.includes(forcedRaw)) ? forcedRaw : null;
      const pool = c.o.actions.length > 1 ? c.o.actions.filter(a => a !== c.last) : c.o.actions;
      const action: SwarmAction = forced ?? pick(pool); c.action = action; c.last = action;
      c.real = (action === "type" && el.hasAttribute("data-typewriter")) || (action === "move" && el.hasAttribute("data-reorder")) || action === "line";
      const sy = this.getScroll();

      const b = this.newBox(); c.box = b; this.boxes.push(b);
      b.x = r.x; b.y = r.y;
      let start: Vec = { x: r.x, y: r.y }, dur = 0;
      switch (action) {
        case "drag": dur = clamp(220 + Math.hypot(r.w, r.h) * 0.35, 260, 520); break;
        case "trace": dur = clamp(400 + 2 * (r.w + r.h) * 0.22, 600, 1000); break;
        case "resize": {
          const s = 0.55;
          c.inner = { x: r.x + (r.w * (1 - s)) / 2, y: r.y + (r.h * (1 - s)) / 2, w: r.w * s, h: r.h * s };
          Object.assign(b, c.inner, { handles: true });
          start = { x: c.inner.x + c.inner.w, y: c.inner.y + c.inner.h }; dur = 560; break;
        }
        case "move": {
          if (c.real) {                          // the real element is displaced by data-dy; drag it back into place
            c.dy = parseFloat(el.getAttribute("data-dy") ?? "0") || 0;
            c.rect = { x: r.x, y: r.y - c.dy, w: r.w, h: r.h };
            Object.assign(b, { x: r.x, y: r.y, w: r.w, h: r.h, handles: true });
            start = { x: r.x + r.w / 2, y: r.y + r.h / 2 }; dur = 760; break;
          }
          c.ghost = { x: (Math.random() < 0.5 ? -1 : 1) * rand(50, 110), y: rand(-36, 36) };
          Object.assign(b, { x: r.x + c.ghost.x, y: r.y + c.ghost.y, w: r.w, h: r.h, handles: true });
          start = { x: b.x + r.w / 2, y: b.y + r.h / 2 }; dur = 680; break;
        }
        case "type": {
          if (c.real) {                          // type the element's real text: start at the first letter
            const caret = c.o.onWork?.(el, "type", 0, "peek");
            start = caret ? { x: caret.x, y: caret.y + sy } : { x: r.x + 14, y: r.y + 16 };
            dur = clamp(Number(el.getAttribute("data-chars") ?? 40) * 26, 650, 2400); break;
          }
          const n = clamp(Math.round(r.h / 26), 1, 3);
          b.lines = Array(n).fill(0); b.lineW = Array.from({ length: n }, () => rand(0.55, 0.95));
          start = { x: r.x + 14, y: r.y + 16 }; dur = 600 + n * 220; break;
        }
        case "line": {                           // a pen draws a long line from top to bottom
          b.hidden = true; start = { x: r.x + r.w / 2, y: r.y }; dur = clamp(r.h * 1.6, 900, 2200); break;
        }
        case "comment": start = { x: r.x + r.w, y: r.y }; dur = 900; c.note = pick(NOTES); break;
      }
      c.work = dur;                                            // how long the work phase lasts once the cursor arrives
      const dist = Math.hypot(start.x - c.x, start.y - c.y);
      this.fly(c, start, clamp(c.o.hop[0] + dist * 0.25, c.o.hop[0], c.o.hop[1]), now);
      return;
    }
    if (!c.worked && !c.wandered) {            // spare cursor: wander to a spot on screen, then leave
      c.wandered = true;
      this.fly(c, { x: rand(this.w * 0.1, this.w * 0.9), y: this.getScroll() + rand(this.h * 0.1, this.h * 0.8) }, rand(800, 1300), now);
      return;
    }
    this.exit(c, now);
  }

  private start() { if (!this.raf) this.raf = requestAnimationFrame(this.frame); }

  private step(c: Cursor, now: number) {
    switch (c.state) {
      case "wait": if (now >= c.t0) this.next(c, now); break;
      case "fly": {
        const t = clamp((now - c.t0) / c.dur, 0, 1), e = c.exiting ? easeInCubic(t) : easeOutExpo(t), u = 1 - e;
        const b0 = u * u * u, b1 = 3 * u * u * e, b2 = 3 * u * e * e, b3 = e * e * e;
        const wob = Math.sin(e * TAU * 1.5 + c.seed) * c.amp * (1 - e);
        c.x = b0 * c.p0.x + b1 * c.c1.x + b2 * c.c2.x + b3 * c.p1.x + c.nx * wob;
        c.y = b0 * c.p0.y + b1 * c.c1.y + b2 * c.c2.y + b3 * c.p1.y + c.ny * wob;
        if (t >= 1) {
          c.x = c.p1.x; c.y = c.p1.y;
          if (c.exiting) c.state = "gone";
          else if (c.el && c.box) {
            c.state = "draw"; c.t0 = now; c.dur = c.work;
            c.tool = TOOL[c.action]; c.box.alpha = 1;
            if (c.real) c.o.onWork?.(c.el, c.action, 0, "start");
          } else { c.state = "idle"; c.t0 = now; c.dur = rand(300, 800); }
        }
        break;
      }
      case "draw": this.work(c, now); break;
      case "hold":
        if (now - c.t0 >= c.dur) {
          if (c.el) c.o.onSnap(c.el, { instant: false });
          if (c.box) c.box.fadeAt = now;
          c.el = null; c.box = null; c.tool = "arrow"; c.state = "wait"; c.t0 = now + rand(20, 60);
        }
        break;
      case "idle": if (now - c.t0 >= c.dur) this.exit(c, now); break;
      default: break;
    }
  }

  /** The "work" phase: each action animates the box and the cursor differently. */
  private work(c: Cursor, now: number) {
    const b = c.box, r = c.rect;
    if (!b) { c.state = "hold"; c.t0 = now; c.dur = 0; return; }
    const t = clamp((now - c.t0) / c.dur, 0, 1);
    switch (c.action) {
      case "drag": {
        const e = easeOutQuart(t);
        c.x = r.x + r.w * e; c.y = r.y + r.h * e; b.w = r.w * e; b.h = r.h * e;
        break;
      }
      case "resize": {
        const e = easeOutQuart(t), w = c.inner.w + (r.w - c.inner.w) * e, h = c.inner.h + (r.h - c.inner.h) * e;
        b.x = r.x + (r.w - w) / 2; b.y = r.y + (r.h - h) / 2; b.w = w; b.h = h;
        c.x = b.x + w; c.y = b.y + h;
        break;
      }
      case "move": {
        if (c.real && c.el) {                    // drag the real element into its slot
          const e = easeInOutCubic(t), dyNow = c.dy * (1 - e);
          b.x = r.x; b.y = r.y + dyNow; b.w = r.w; b.h = r.h;
          c.x = b.x + r.w / 2; c.y = b.y + r.h / 2;
          b.guides = Math.abs(dyNow) < 20 ? r : null;
          c.o.onWork?.(c.el, "move", e, "tick");
          break;
        }
        const e = easeOutCubic(t), gx = c.ghost.x * (1 - e), gy = c.ghost.y * (1 - e);
        b.x = r.x + gx; b.y = r.y + gy; b.w = r.w; b.h = r.h;
        c.x = b.x + r.w / 2; c.y = b.y + r.h / 2;
        b.guides = Math.hypot(gx, gy) < 20 ? r : null;       // alignment guides appear as it locks on
        break;
      }
      case "type": {
        if (c.real && c.el) {                    // real typing: the caret position comes from the page
          const grow = easeOutQuart(clamp(t / 0.12, 0, 1));
          b.w = r.w * grow; b.h = r.h * grow;
          const caret = c.o.onWork?.(c.el, "type", clamp((t - 0.12) / 0.88, 0, 1), "tick");
          if (caret) { c.x = caret.x; c.y = caret.y + this.getScroll(); }
          break;
        }
        const grow = easeOutQuart(clamp(t / 0.25, 0, 1)), n = b.lines.length;
        b.w = r.w * grow; b.h = r.h * grow;
        const p = clamp((t - 0.25) / 0.75, 0, 1) * n;
        for (let i = 0; i < n; i++) b.lines[i] = clamp(p - i, 0, 1);
        const li = Math.min(n - 1, Math.floor(p));
        c.x = r.x + 14 + (r.w - 28) * b.lineW[li] * b.lines[li]; c.y = r.y + 16 + li * 26;
        break;
      }
      case "trace": {
        const e = easeOutCubic(t), P = 2 * (r.w + r.h), pt = perimeterPoint(r, P * e);
        b.w = r.w; b.h = r.h; b.trace = e; c.x = pt.x; c.y = pt.y;
        break;
      }
      case "line": {
        const e = easeInOutCubic(t);
        c.x = r.x + r.w / 2 + Math.sin(e * 18) * 3; c.y = r.y + r.h * e;
        if (c.el) c.o.onWork?.(c.el, "line", e, "tick");
        break;
      }
      case "comment": {
        b.w = r.w; b.h = r.h; b.alpha = clamp(t / 0.2, 0, 1);
        c.x = r.x + r.w; c.y = r.y;
        b.pin = { t: clamp((t - 0.2) / 0.3, 0, 1), text: c.note, color: c.color };
        break;
      }
    }
    if (t >= 1) {
      if (c.real && c.el) c.o.onWork?.(c.el, c.action, 1, "end");
      b.done = true; b.guides = null; c.state = "hold"; c.t0 = now; c.dur = c.action === "type" || c.action === "comment" ? 160 : 90; }
  }

  private frame = (now: number) => {
    this.raf = 0;
    const ctx = this.ctx, sy = this.getScroll();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);

    for (const c of this.cursors) this.step(c, now);
    this.boxes = this.boxes.filter(b => !b.fadeAt || now - b.fadeAt < 320);
    for (const b of this.boxes) {
      if (b.fadeAt) { const t = clamp((now - b.fadeAt) / 320, 0, 1); b.alpha = 1 - easeOutCubic(t); b.grow = t * 8; }
      this.drawBox(b, sy);
    }
    const live: Cursor[] = [];
    for (const c of this.cursors) {
      if (c.state === "gone") { if (--c.job.left === 0) c.job.resolve(); continue; }
      live.push(c); this.drawCursor(c, sy);
    }
    this.cursors = live;
    ctx.globalAlpha = 1; ctx.setLineDash([]);
    if (this.cursors.length || this.boxes.length) this.start();   // otherwise the loop stops itself
  };

  private roundRect(x: number, y: number, w: number, h: number, r: number) {
    const c = this.ctx; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  private textWidth(text: string, font: string) {
    const k = font + text;
    let w = this.textW.get(k);
    if (w === undefined) { this.ctx.font = font; w = this.ctx.measureText(text).width; this.textW.set(k, w); }
    return w;
  }

  private drawBox(b: Box, sy: number) {
    const ctx = this.ctx, g = b.grow;
    const x = Math.round(b.x - g) + 0.5, y = Math.round(b.y - sy - g) + 0.5, w = Math.round(b.w + g * 2), h = Math.round(b.h + g * 2);
    if (b.hidden || w < 1 || h < 1 || y > this.h + 40 || y + h < -40) return;
    ctx.globalAlpha = b.alpha;

    if (b.guides) {                                           // alignment guides while a box is being moved
      const gx0 = Math.round(b.guides.x) + 0.5, gx1 = Math.round(b.guides.x + b.guides.w) + 0.5;
      const gy0 = Math.round(b.guides.y - sy) + 0.5, gy1 = Math.round(b.guides.y + b.guides.h - sy) + 0.5;
      ctx.strokeStyle = `rgba(${GUIDE},.85)`; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(gx0, 0); ctx.lineTo(gx0, this.h); ctx.moveTo(gx1, 0); ctx.lineTo(gx1, this.h);
      ctx.moveTo(0, gy0); ctx.lineTo(this.w, gy0); ctx.moveTo(0, gy1); ctx.lineTo(this.w, gy1); ctx.stroke();
      ctx.setLineDash([]);
    }

    const tracing = b.trace < 1;
    if (!tracing) { ctx.fillStyle = `rgba(${this.rgb},.06)`; ctx.fillRect(x, y, w, h); }
    ctx.lineWidth = 1; ctx.strokeStyle = `rgb(${this.rgb})`;
    if (tracing) { const P = 2 * (w + h); ctx.setLineDash([P * b.trace, P]); }
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);

    if (b.lines.length) {                                     // text lines being "typed"
      ctx.fillStyle = `rgba(${this.rgb},.5)`;
      b.lines.forEach((p, i) => {
        const lw = (b.w - 28) * b.lineW[i] * p;
        if (lw > 1) { this.roundRect(x + 14, y + 12 + i * 26, lw, 7, 3.5); ctx.fill(); }
      });
    }

    const showHandles = b.handles || b.done || b.fadeAt > 0;
    if (!showHandles) return;
    ctx.fillStyle = this.surface; ctx.strokeStyle = `rgb(${this.rgb})`;
    for (const [hx, hy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {   // corner handles
      ctx.fillRect(hx - 3.5, hy - 3.5, 7, 7); ctx.strokeRect(hx - 3.5, hy - 3.5, 7, 7);
    }
    const font = "700 10.5px Manrope, system-ui, sans-serif", label = `${Math.round(b.w)} × ${Math.round(b.h)}`;
    const pw = this.textWidth(label, font) + 12;
    let py = y + h + 9; if (py + 18 > this.h) py = y - 27;
    this.roundRect(x + w / 2 - pw / 2, py, pw, 18, 6); ctx.fillStyle = `rgb(${this.rgb})`; ctx.fill();
    ctx.fillStyle = this.ink; ctx.font = font; ctx.textBaseline = "middle"; ctx.fillText(label, x + w / 2 - pw / 2 + 6, py + 9.5);

    if (b.pin && b.pin.t > 0) this.drawPin(b, x + w, y);
  }

  private drawPin(b: Box, px: number, py: number) {
    const ctx = this.ctx, pin = b.pin as Pin, t = easeOutCubic(pin.t), rad = 11 * t;
    const font = "600 11px Manrope, system-ui, sans-serif", tw = this.textWidth(pin.text, font) + 18;
    ctx.save(); ctx.globalAlpha = b.alpha * t;
    const bx = Math.max(8, px - tw - rad * 2 - 6), by = py - 30;                   // bubble sits to the left of the pin
    this.roundRect(bx, by, tw, 24, 12); ctx.fillStyle = pin.color; ctx.fill();
    ctx.fillStyle = this.ink; ctx.font = font; ctx.textBaseline = "middle"; ctx.fillText(pin.text, bx + 9, by + 12.5);
    ctx.beginPath(); ctx.arc(px, py, rad, 0, TAU); ctx.fillStyle = pin.color; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
    ctx.restore();
  }

  private drawCursor(c: Cursor, sy: number) {
    const ctx = this.ctx, x = Math.round(c.x), y = Math.round(c.y - sy);
    if (x < -120 || x > this.w + 120 || y < -80 || y > this.h + 80) return;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 1; ctx.lineJoin = "round"; ctx.lineCap = "round";
    let tagX = 11, tagY = 17;
    if (c.tool === "arrow") {
      ctx.save(); ctx.translate(1, 2); ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fill(P_ARROW); ctx.restore();
      ctx.fillStyle = c.color; ctx.fill(P_ARROW);
      ctx.lineWidth = 1.2; ctx.strokeStyle = "#fff"; ctx.stroke(P_ARROW);
    } else {
      const path = c.tool === "ibeam" ? P_IBEAM : c.tool === "resize" ? P_RESIZE : c.tool === "pen" ? P_PEN : P_MOVE;
      ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 4; ctx.stroke(path);       // outline for contrast
      ctx.strokeStyle = c.color; ctx.lineWidth = 1.8; ctx.stroke(path);
      if (c.tool !== "ibeam") { ctx.fillStyle = c.color; ctx.fill(path); }
      tagX = c.tool === "pen" ? 14 : 12; tagY = c.tool === "pen" ? 2 : 12;
    }
    const font = "700 11px Manrope, system-ui, sans-serif", pw = this.textWidth(c.name, font) + 14;
    this.roundRect(tagX, tagY, pw, 18, 9); ctx.fillStyle = c.color; ctx.fill();
    ctx.fillStyle = this.ink; ctx.font = font; ctx.textBaseline = "middle"; ctx.fillText(c.name, tagX + 7, tagY + 9.5);
    ctx.restore();
  }
}
