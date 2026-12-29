import { useState } from "react";
import SplitText from "./SplitText";
import { caseStudies } from "../data/caseStudies";

export default function Projects() {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <section className="section" id="projects">
      <SplitText as="h2" text="Selected projects" swarm />
      <p className="projects-intro">A selection of systems, tools, and research projects. Open a project to explore the problem, approach, technologies, and work behind it.</p>
      <div className="project-list">
        {caseStudies.map((project, index) => {
          const open = expanded === project.slug;
          return (
            <article className={`project-entry${open ? " is-open" : ""}`} key={project.slug} data-swarm-target>
              <button className="project-trigger" type="button" aria-expanded={open} aria-controls={`case-${project.slug}`} onClick={() => setExpanded(v => v === project.slug ? null : project.slug)}>
                <span className="project-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span className="project-heading">
                  <span className="project-name">{project.title}</span>
                  <span className="project-summary">{project.cardSummary}</span>
                  <span className="project-tags">{project.technologies.join(" · ")}</span>
                </span>
                <span className="project-open-label">{open ? "Close case study" : "Explore case study"}</span>
                <span className="project-chevron" aria-hidden="true">{open ? "−" : "+"}</span>
              </button>
              <div className="project-detail" id={`case-${project.slug}`} hidden={!open}>
                <div className="project-detail-lead">
                  <p className="eyebrow">{project.category} / Case study</p>
                  <h3>{project.title}</h3><p>{project.overview}</p>
                </div>
                <div className="project-detail-grid">
                  <section><h4>Problem</h4><p>{project.problem}</p></section>
                  <section><h4>Approach</h4><p>{project.approach}</p></section>
                  <section><h4>What it demonstrates</h4><ul>{project.demonstrates.map(x => <li key={x}>{x}</li>)}</ul></section>
                  <section><h4>My contribution</h4><p>{project.contribution}</p></section>
                </div>
                <div className="project-detail-footer">
                  <div><h4>Technologies</h4><p>{project.technologies.join(" · ")}</p></div>
                  <div className="project-actions">
                    {project.repository && <a className="text-link" href={project.repository} target="_blank" rel="noopener noreferrer">View repository ↗</a>}
                    <a className="text-link" href={`https://github.com/zoidabyte/personal-website/blob/main/portfolio-showcase/${project.slug}/case-study.md`} target="_blank" rel="noopener noreferrer">Read full notes ↗</a>
                  </div>
                </div>
                {project.note && <p className="project-verification-note">{project.note}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
