import { useEffect } from "react";
import { clamp, isReduced, qsa } from "../lib/motion";

/* Buttons and icon links lean toward the mouse. Fine pointers only, never with reduced motion. */
export function useMagnetic() {
  useEffect(() => {
    if (isReduced() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const cleanups: (() => void)[] = [];
    qsa(".btn, .icon-links a, .nav-cta").forEach(el => {
      let r: DOMRect | null = null;
      const enter = () => { r = el.getBoundingClientRect(); };
      const move = (e: PointerEvent) => {
        if (!r) return;
        el.style.setProperty("--mx", clamp((e.clientX - (r.left + r.width / 2)) * 0.25, -7, 7) + "px");
        el.style.setProperty("--my", clamp((e.clientY - (r.top + r.height / 2)) * 0.3, -6, 6) + "px");
      };
      const leave = () => { r = null; el.style.removeProperty("--mx"); el.style.removeProperty("--my"); };
      el.addEventListener("pointerenter", enter); el.addEventListener("pointermove", move as EventListener); el.addEventListener("pointerleave", leave);
      cleanups.push(() => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move as EventListener); el.removeEventListener("pointerleave", leave); });
    });
    return () => cleanups.forEach(fn => fn());
  }, []);
}
