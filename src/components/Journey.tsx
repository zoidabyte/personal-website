import Typed from "./Typed";
import { journey } from "../data/content";

export default function Journey() {
  return (
    <section className="section" id="journey">
      <Typed as="h2" text="How I got here" />
      <ol className="timeline">
        <span className="tl-track" data-swarm-target="" data-swarm-action="line" aria-hidden="true" />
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
