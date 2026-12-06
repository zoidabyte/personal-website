import { useEffect } from "react";
import { qsa } from "../lib/motion";

/* Marks the nav link for the section you are reading with aria-current. */
export function useScrollSpy() {
  useEffect(() => {
    const links = qsa<HTMLAnchorElement>('#site-nav a[href^="#"]');
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(l => l.removeAttribute("aria-current"));
        links.find(l => l.getAttribute("href") === "#" + e.target.id)?.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    qsa("main section[id]").forEach(s => io.observe(s));
    return () => io.disconnect();
  }, []);
}
