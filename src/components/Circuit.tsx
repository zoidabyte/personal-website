import { useEffect, useRef } from "react";
import { startCircuit } from "../lib/circuit";
import { isReduced } from "../lib/motion";

export default function Circuit() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? startCircuit(ref.current, isReduced()) : undefined), []);
  return <canvas ref={ref} className="circuit" id="circuit" aria-hidden="true" />;
}
