import SplitText from "./SplitText";
import { wins } from "../data/content";

export default function Wins() {
  return (
    <section className="section" id="wins">
      <SplitText as="h2" text="Wins so far" swarm />
      <ul className="wins" data-swarm-target>
        {wins.map(w => <li key={w.text}><span className="year">{w.year}</span><span>{w.text}</span></li>)}
      </ul>
    </section>
  );
}
