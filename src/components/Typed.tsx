import { Fragment, type ElementType } from "react";

/* Text that the cursor swarm really types out, letter by letter.
   Every character is its own span; while data-typing is set, only the spans marked data-on are visible.
   (The swarm hook flips those attributes, React never touches them.) Without the swarm it is plain text. */
type Props = { text: string; as?: ElementType; className?: string };

export default function Typed({ text, as: Tag = "p", className = "" }: Props) {
  const words = text.split(" ");
  return (
    <Tag className={`typewriter ${className}`.trim()} data-swarm-target="" data-swarm-action="type" data-typewriter="" data-chars={text.length}>
      {words.map((w, wi) => (
        <Fragment key={wi}>
          <span className="tw">{[...w].map((ch, ci) => <span className="ch" key={ci}>{ch}</span>)}</span>
          {wi < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
