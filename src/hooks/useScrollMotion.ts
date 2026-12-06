import { useEffect } from "react";
import { clamp, isReduced, qs, qsa } from "../lib/motion";
import { getLenis } from "./useLenis";

/* Scroll-linked motion: progress bar, drifting hero word, and the journey line that fills as you read.
   Lenis already smooths the scroll itself, so these simply follow it. Layout is measured once (and on resize);
   the per-frame work only writes transforms, so there are no layout reads while scrolling. */
export function useScrollMotion() {
  useEffect(() => {
    const reduce = isReduced();
    const bar = qs(".progress"), giant = qs(".giant"), tl = qs(".timeline"), fill = qs(".tl-fill");
    const steps = qsa(".timeline > li");
    let docMax = 1, tlTop = 0, tlH = 1, stepAt: number[] = [], lastActive = -1, ticking = false, measureT = 0, raf = 0;

    function update() {
      ticking = false;
      const y = window.scrollY, vh = window.innerHeight;
      if (bar) bar.style.transform = `scaleX(${clamp(y / docMax, 0, 1)})`;
      if (giant && !reduce) giant.style.transform = `translate3d(0, ${Math.min(y, vh) * 0.18}px, 0)`;
      if (tl) {
        const p = reduce ? 1 : clamp((y + vh * 0.62 - tlTop) / tlH, 0, 1);
        if (fill && !reduce) fill.style.transform = `scaleY(${p})`;
        const active = stepAt.filter(s => s <= p).length;
        if (reduce || active !== lastActive) {
          lastActive = active;
          steps.forEach((li, i) => li.toggleAttribute("data-active", reduce || i < active));
        }
      }
    }
    function measure() {
      docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (tl) {
        tlTop = tl.getBoundingClientRect().top + window.scrollY; tlH = tl.offsetHeight || 1;
        stepAt = steps.map(li => (li.offsetTop + 10) / tlH);
      }
      update();
    }
    const schedule = () => { if (!ticking) { ticking = true; raf = requestAnimationFrame(update); } };
    const remeasure = () => { clearTimeout(measureT); measureT = window.setTimeout(measure, 150); };

    const lenis = getLenis();
    if (lenis) lenis.on("scroll", schedule); else addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", remeasure);
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    document.fonts?.ready.then(measure);
    measure();

    return () => {
      lenis?.off("scroll", schedule); removeEventListener("scroll", schedule); removeEventListener("resize", remeasure);
      ro.disconnect(); clearTimeout(measureT); cancelAnimationFrame(raf);
    };
  }, []);
}
