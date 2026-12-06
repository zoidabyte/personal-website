import SplitText from "./SplitText";
import { journey } from "../data/content";

export default function Journey() {
  return (
    <section className="section" id="journey">
      <SplitText as="h2" text="How I got here" swarm />
      <ol className="timeline">
        <span className="tl-fill" aria-hidden="true" />
        {journey.map(j => (
          <li key={j.year} data-swarm-target>
            <span className="year">{j.year}</span>
            <h3>{j.title}</h3>
            <p>{j.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
