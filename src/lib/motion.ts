/* Flags set by the inline script in index.html, before first paint. */
const root = document.documentElement;
export const isReduced = () => root.classList.contains("reduced");
export const isSwarm = () => root.classList.contains("swarm");

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const qs = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => ctx.querySelector<T>(sel);
export const qsa = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) => [...ctx.querySelectorAll<T>(sel)];

/* Shared between the anchor-scroll handler and the section choreography. */
export const scrollState = { jumping: false };
export const JUMP_END = "ewv:jump-end";
