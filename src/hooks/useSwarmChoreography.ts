import { useEffect } from "react";
import { SwarmBuilder } from "../lib/swarm";
import { JUMP_END, clamp, isSwarm, qs, qsa, scrollState } from "../lib/motion";

/* Entrance choreography.
   - Swarm mode: loader monogram, then 14 cursors assemble the hero. Each section below is rebuilt once,
     the first time it scrolls into view (4 to 8 cursors). Any click, key or wheel skips the intro.
   - Reduced motion: no cursors, targets simply fade in as they scroll into view.
   Targets are any element with [data-swarm-target]. "Built" is an attribute (data-built), not a class,
   so React re-renders can never wipe it. Every async step checks `cancelled` so React StrictMode is safe. */
const build = (el: HTMLElement, instant = false) => {
  if (instant) el.setAttribute("data-instant", "");
  el.setAttribute("data-built", "");
};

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
      void swarm.run(targets, { cursors: scale(clamp(Math.ceil(targets.length / 2), 4, 8)), hop: [380, 720], stagger: [40, 70], onSnap: snap });
      later(() => targets.forEach(el => snap(el, { instant: true })), 8000);   // safety net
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
        await swarm.run(heroTargets, { cursors: scale(14), hop: [750, 1450], stagger: [40, 70], delay: 150, onSnap: snap });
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
