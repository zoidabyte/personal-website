import SplitText from "./SplitText";
import { projects } from "../data/content";

/* When you have photos, add this inside a row's .row-main:
   <div className="thumb-wrap"><img className="thumb" src="/images/photo.jpg" alt="..." /></div>   (zooms 3% on hover) */
export default function Projects() {
  return (
    <section className="section" id="projects">
      <SplitText as="h2" text="Selected projects" swarm />
      <ul className="rows">
        {projects.map(p => (
          <li className="row" key={p.title} data-swarm-target>
            <div className="row-main">
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <p className="meta">{p.tags}</p>
              {p.links && (
                <p className="row-links">
                  {p.links.map(l => <a className="text-link" key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
                </p>
              )}
            </div>
            <div className="row-result">
              <p className="result-label">{p.resultLabel}</p>
              {p.results.map(r => <p key={r.text}>{r.label && <strong>{r.label} </strong>}{r.text}</p>)}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
