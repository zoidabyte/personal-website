import { useEffect, useState } from "react";
import { nav, site } from "../data/content";
import { getLenis } from "../hooks/useLenis";

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const lenis = getLenis();
    if (open) lenis?.stop(); else lenis?.start();
    return () => lenis?.start();
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="site-header" data-swarm-target>
      <a className="brand" href="#top">{site.initials}</a>
      <button className="menu-btn" type="button" aria-expanded={open} aria-controls="site-nav" aria-label="Menu" onClick={() => setOpen(o => !o)}>
        <span /><span />
      </button>
      <nav id="site-nav" className={open ? "open" : undefined} aria-label="Main" onClick={e => { if ((e.target as Element).closest("a")) setOpen(false); }}>
        {nav.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
        <a className="nav-cta" href="#contact">Contact</a>
      </nav>
    </header>
  );
}
