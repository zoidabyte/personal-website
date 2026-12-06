import { useEffect } from "react";
import { SwarmBuilder, type SwarmAction } from "../lib/swarm";
import { JUMP_END, clamp, isSwarm, qs, qsa, scrollState } from "../lib/motion";

/* Entrance choreography.
   - Swarm mode: loader monogram, then 14 cursors assemble the hero. Each section below is rebuilt once,
     the first time it scrolls into view (4 to 8 cursors). Any click, key or wheel skips the intro.
   - Reduced motion: no cursors, targets simply fade in as they scroll into view.
   Targets are any element with [data-swarm-target]. "Built" is an attribute (data-built), not a class,
   so React re-renders can never wipe it. Every async step checks `cancelled` so React StrictMode is safe. */
const reveal = (el: HTMLElement, instant = false) => {
  if (instant) el.setAttribute("data-instant", "");
  el.setAttribute("data-built", "");
};
/** Final state for a target: visible, text fully typed, items back in their real slot, lines fully drawn. */
const build = (el: HTMLElement, instant = false) => {
  el.removeAttribute("data-typing");
  if (el.hasAttribute("data-reorder")) { el.removeAttribute("data-reorder"); el.removeAttribute("data-moving"); el.removeAttribute("data-dy"); el.style.removeProperty("--dy"); }
  if (el.classList.contains("tl-track")) el.style.setProperty("--cut", "0%");
  reveal(el, instant);
};

/* ---- real typing: the caret follows the last visible letter ---- */
const typers = new WeakMap<HTMLElement, { chars: HTMLElement[]; n: number }>();
const typer = (el: HTMLElement) => {
  let t = typers.get(el);
  if (!t) { t = { chars: qsa(".ch", el), n: 0 }; typers.set(el, t); }
  return t;
};
const caretAt = (el: HTMLElement) => {
  const t = typer(el);
  if (!t.chars.length) return undefined;
  const first = t.n === 0;
  const r = t.chars[first ? 0 : t.n - 1].getBoundingClientRect();
  return { x: first ? r.left : r.right, y: r.top + r.height / 2 };
};

/* ---- real rearranging: shuffle a couple of timeline items out of order, cursors drag them back ---- */
function jumble(items: HTMLElement[]): HTMLElement[] {
  const n = items.length;
  if (n < 3) return [];
  const heights = items.map(li => li.offsetHeight);
  const truth = items.map(li => li.offsetTop - items[0].offsetTop);
  const order = items.map((_, i) => i);
  const swaps: [number, number][] = [[0, 2], [1, 3], [2, 4], [0, 1], [3, 4]].filter(([a, b]) => a < n && b < n) as [number, number][];
  const first = swaps[(Math.random() * swaps.length) | 0];
  const second = swaps.find(([a, b]) => a !== first[0] && a !== first[1] && b !== first[0] && b !== first[1]);
  [first, second].forEach(sw => { if (sw) [order[sw[0]], order[sw[1]]] = [order[sw[1]], order[sw[0]]]; });
  let top = 0;
  const shown: number[] = [];
  order.forEach(idx => { shown[idx] = top; top += heights[idx]; });
  const moved: HTMLElement[] = [];
  items.forEach((li, i) => {
    const dy = Math.round(shown[i] - truth[i]);
    if (dy !== 0) { li.setAttribute("data-reorder", ""); li.setAttribute("data-dy", String(dy)); li.style.setProperty("--dy", dy + "px"); moved.push(li); }
  });
  return moved;
}

export function useSwarmChoreography() {
  useEffect(() => {
    const root = document.documentElement;
    const timers: number[] = [];
    let cancelled = false;
    const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };

    /* ---- Reduced motion / no canvas: fade targets in on scroll ---- */
    if (!isSwarm()) {
      const io = new IntersectionObserver(entries => {
        let i = 0;
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          const el = en.target as HTMLElement;
          el.style.transitionDelay = Math.min(i++, 5) * 80 + "ms";
          build(el); io.unobserve(el);
          later(() => { el.style.transitionDelay = ""; }, 1000);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      qsa("[data-swarm-target]").forEach(el => io.observe(el));
      qs("#loader")?.remove();
      return () => { io.disconnect(); timers.forEach(clearTimeout); };
    }

    /* ---- Swarm mode ---- */
    const canvas = qs<HTMLCanvasElement>("#swarm");
    if (!canvas) { root.classList.add("swarm-failsafe"); return; }
    const swarm = new SwarmBuilder({ canvas, getScroll: () => window.scrollY });
    const snap = (el: HTMLElement, info?: { instant: boolean }) => build(el, info?.instant);
    /* Drives the real page while a cursor works on it */
    const onWork = (el: HTMLElement, action: SwarmAction, e: number, phase: "peek" | "start" | "tick" | "end") => {
      if (action === "type") {
        const t = typer(el);
        if (phase === "peek") { t.n = 0; return caretAt(el); }
        if (phase === "start") {
          t.n = 0; t.chars.forEach(c => c.removeAttribute("data-on"));
          el.setAttribute("data-typing", ""); reveal(el, true);      // visible, but with no letters yet
          return caretAt(el);
        }
        if (phase === "tick") {
          const target = Math.floor(e * t.chars.length);
          while (t.n < target) t.chars[t.n++].setAttribute("data-on", "");
          return caretAt(el);
        }
        el.removeAttribute("data-typing");
      } else if (action === "move" && el.hasAttribute("data-reorder")) {
        const dy = parseFloat(el.getAttribute("data-dy") ?? "0") || 0;
        if (phase === "start") el.setAttribute("data-moving", "");      // "picked up": see-through and on top while it travels
        el.style.setProperty("--dy", (phase === "end" ? 0 : dy * (1 - e)) + "px");
        if (phase === "end") el.removeAttribute("data-moving");
      } else if (action === "line") {
        el.style.setProperty("--cut", (phase === "end" ? 0 : (1 - e) * 100) + "%");
      }
      return undefined;
    };

    const small = window.innerWidth < 700;                       // phones get a smaller swarm (lighter, less cluttered)
    const scale = (n: number) => Math.max(3, Math.round(small ? n * 0.65 : n));

    const heroTargets = qsa(".site-header[data-swarm-target], .hero [data-swarm-target]");
    const sections = qsa("main > section.section");
    const built = new WeakSet<Element>();
    let ready = false, introRunning = false;

    const buildSection = (sec: HTMLElement) => {
      if (built.has(sec)) return;
      built.add(sec);
      const targets = qsa("[data-swarm-target]", sec).filter(el => !el.hasAttribute("data-built"));
      if (!targets.length) return;
      later(() => targets.forEach(el => snap(el, { instant: true })), 9000);   // safety net

      if (sec.id === "journey") { buildJourney(sec, targets); return; }
      void swarm.run(targets, { cursors: scale(clamp(Math.ceil(targets.length / 2), 4, 8)), hop: [380, 720], stagger: [40, 70], onSnap: snap, onWork });
    };

    /* "How I got here": the heading is typed, the items appear OUT OF ORDER, cursors drag them back
       into place, and a pen draws the long timeline line down the side. */
    const buildJourney = (sec: HTMLElement, targets: HTMLElement[]) => {
      const items = qsa(".timeline > li", sec);
      const track = qs(".tl-track", sec);
      const rest = targets.filter(el => !items.includes(el) && el !== track);
      if (rest.length) void swarm.run(rest, { cursors: Math.min(rest.length, 3), hop: [380, 720], stagger: [40, 70], onSnap: snap, onWork });

      const moved = jumble(items);                       // shuffled: some items are in the wrong place
      items.forEach(li => reveal(li));                   // they fade in jumbled
      later(() => {
        if (cancelled) return;
        const n = scale(moved.length);
        if (moved.length) void swarm.run(moved, { cursors: Math.min(n, moved.length), actions: ["move"] as SwarmAction[], hop: [420, 700], stagger: [420, 560], delay: 150, onSnap: snap, onWork });
        if (track) void swarm.run([track], { cursors: 1, actions: ["line"] as SwarmAction[], hop: [500, 900], stagger: [60, 90], delay: 100, onSnap: snap, onWork });
      }, 800);
    };
    const revealNow = (sec: HTMLElement) => {                                  // sections scrolled past: no cursors
      built.add(sec);
      qsa("[data-swarm-target]", sec).forEach(el => snap(el, { instant: true }));
    };
    const flush = () => {
      if (cancelled || !ready || scrollState.jumping) return;
      const vh = window.innerHeight;
      sections.forEach(sec => {
        if (built.has(sec)) return;
        const r = sec.getBoundingClientRect();
        if (r.bottom < 0) revealNow(sec);
        else if (r.top < vh * 0.82 && r.bottom > vh * 0.18) buildSection(sec);
      });
    };
    const sectionIO = new IntersectionObserver(flush, { threshold: [0, 0.15, 0.4] });
    sections.forEach(s => sectionIO.observe(s));
    window.addEventListener(JUMP_END, flush);

    /* Skip: any click, key or wheel finishes the intro immediately */
    let skipped = false, resolveSkip: () => void = () => {};
    const skipPromise = new Promise<void>(r => { resolveSkip = r; });
    const onSkip = () => { skipped = true; resolveSkip(); if (introRunning) swarm.skip(); };
    const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    skipEvents.forEach(ev => window.addEventListener(ev, onSkip, { passive: true }));
    const disarmSkip = () => skipEvents.forEach(ev => window.removeEventListener(ev, onSkip));

    const sleep = (ms: number) => new Promise<void>(r => { later(r, ms); });

    (async () => {
      const t0 = performance.now();
      window.scrollTo(0, 0);
      await Promise.race([document.fonts ? document.fonts.ready : sleep(0), sleep(1400)]);
      if (cancelled) return;
      const left = 950 - (performance.now() - t0);
      if (left > 0 && !skipped) await Promise.race([sleep(left), skipPromise]);
      if (cancelled) return;

      root.classList.add("go");
      const loader = qs("#loader");
      if (loader) { loader.classList.add("out"); later(() => loader.remove(), 700); }

      if (skipped) {
        heroTargets.forEach(el => snap(el, { instant: true }));
      } else {
        introRunning = true;
        later(() => heroTargets.forEach(el => snap(el, { instant: true })), 9000);   // safety net
        await swarm.run(heroTargets, { cursors: scale(14), hop: [750, 1450], stagger: [40, 70], delay: 150, onSnap: snap, onWork });
        introRunning = false;
        if (cancelled) return;
      }
      disarmSkip();
      root.classList.add("built");
      ready = true;
      flush();
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      sectionIO.disconnect();
      window.removeEventListener(JUMP_END, flush);
      disarmSkip();
      swarm.destroy();
    };
  }, []);
}
