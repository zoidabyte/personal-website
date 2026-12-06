import { useState, type CSSProperties } from "react";
import { isReduced } from "../lib/motion";

/* Faint grid + film grain (pure CSS) and a few slow drifting specks (GPU transforms only). */
export default function Ambient() {
  const [specks] = useState(() => {
    if (isReduced()) return [];
    const n = window.innerWidth < 700 ? 8 : 16, r = Math.random;
    return Array.from({ length: n }, () => ({
      "--x": `${r() * 100}%`, "--y": `${r() * 100}%`, "--s": `${(2 + r() * 2).toFixed(1)}px`,
      "--dx": `${(r() * 120 - 60).toFixed(0)}px`, "--dy": `${(r() * 160 - 80).toFixed(0)}px`,
      "--d": `${(18 + r() * 22).toFixed(1)}s`, "--dl": `-${(r() * 30).toFixed(1)}s`,
    } as CSSProperties));
  });
  return <div className="ambient" aria-hidden="true">{specks.map((s, i) => <i key={i} style={s} />)}</div>;
}
