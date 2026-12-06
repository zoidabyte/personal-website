import { Fragment, type CSSProperties, type ElementType } from "react";

/* Renders each word inside a mask so it can slide up when the element is built.
   Words are real React nodes (never mutated by hand), so re-renders stay safe. */
type Props = { text: string; as?: ElementType; className?: string; swarm?: boolean };

export default function SplitText({ text, as: Tag = "span", className = "", swarm = false }: Props) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag className={`split ${className}`.trim()} {...(swarm ? { "data-swarm-target": "" } : {})}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w"><span style={{ "--i": i } as CSSProperties}>{w}</span></span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
