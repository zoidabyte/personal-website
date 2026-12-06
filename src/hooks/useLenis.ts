import { useEffect } from "react";
import Lenis from "lenis";
import { JUMP_END, easeOutExpo, isReduced, qs, scrollState } from "../lib/motion";

let instance: Lenis | null = null;
export const getLenis = () => instance;

/* Inertia scrolling (lerp 0.09) plus glide-to-anchor for every in-page link. Off for reduced motion. */
export function useLenis() {
  useEffect(() => {
    const reduced = isReduced();
    let lenis: Lenis | null = null, raf = 0;
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, smoothWheel: true, autoRaf: false });
      instance = lenis;
      const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }

    const done = () => { scrollState.jumping = false; window.dispatchEvent(new Event(JUMP_END)); };
    const goTo = (target: HTMLElement | 0) => {
      scrollState.jumping = true;
      if (lenis) {
        lenis.scrollTo(target, { offset: target === 0 ? 0 : -64, duration: 1.6, easing: easeOutExpo, onComplete: done });
      } else {
        if (target === 0) window.scrollTo({ top: 0, behavior: "auto" }); else target.scrollIntoView({ behavior: "auto" });
        setTimeout(done, 100);
      }
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href") ?? "";
      const el = id === "#top" ? 0 : qs(id);
      if (el === null) return;
      e.preventDefault();
      goTo(el);
      history.pushState(null, "", id);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
      lenis?.destroy();
      instance = null;
    };
  }, []);
}
