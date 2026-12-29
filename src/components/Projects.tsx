import { useEffect, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import SplitText from "./SplitText";
import { caseStudies, type CaseStudy } from "../data/caseStudies";

type Origin = { x: number; y: number; sx: number; sy: number };
type Slide = "visual" | "documentation" | "workflow";

const slideLabels: { id: Slide; label: string }[] = [
  { id: "visual", label: "Project visual" },
  { id: "documentation", label: "Documentation" },
  { id: "workflow", label: "Workflow" },
];

function projectMark(title: string) {
  if (title === "FLOODNAV 2.0") return "≈";
  if (title === "Bench") return "⌘";
  if (title === "Pocket Budget") return "₱";
  if (title === "Computer Laboratory Inventory System") return "▦";
  return "⌬";
}

export default function Projects() {
  const [activeProject, setActiveProject] = useState<CaseStudy | null>(null);
  const [origin, setOrigin] = useState<Origin>({ x: 0, y: 0, sx: 0.2, sy: 0.2 });
  const [activeSlide, setActiveSlide] = useState<Slide>("visual");

  const closeProject = () => setActiveProject(null);

  const openProject = (project: CaseStudy, event: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const finalLeft = window.innerWidth * 0.04;
    const finalTop = window.innerHeight * 0.05;
    const finalWidth = window.innerWidth * 0.92;
    const finalHeight = window.innerHeight * 0.9;
    setOrigin({
      x: rect.left - finalLeft,
      y: rect.top - finalTop,
      sx: rect.width / finalWidth,
      sy: rect.height / finalHeight,
    });
    setActiveSlide("visual");
    setActiveProject(project);
  };

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProject();
      if (event.key === "ArrowRight") {
        setActiveSlide(current => slideLabels[(slideLabels.findIndex(slide => slide.id === current) + 1) % slideLabels.length].id);
      }
      if (event.key === "ArrowLeft") {
        setActiveSlide(current => slideLabels[(slideLabels.findIndex(slide => slide.id === current) + slideLabels.length - 1) % slideLabels.length].id);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeProject]);

  const moveProject = (direction: -1 | 1) => {
    if (!activeProject) return;
    const index = caseStudies.findIndex(project => project.slug === activeProject.slug);
    setActiveProject(caseStudies[(index + direction + caseStudies.length) % caseStudies.length]);
    setActiveSlide("visual");
  };

  const panelStyle = {
    "--origin-x": `${origin.x}px`,
    "--origin-y": `${origin.y}px`,
    "--origin-sx": origin.sx,
    "--origin-sy": origin.sy,
  } as CSSProperties;

  return (
    <section className="section projects-section" id="projects">
      <div className="projects-heading-row">
        <div>
          <p className="projects-kicker">Selected work / 01—05</p>
          <SplitText as="h2" text="Selected projects" swarm />
          <p className="projects-intro">A collection of systems, tools, and research projects. Select a card to inspect the work behind it.</p>
        </div>
        <span className="projects-count">05 <i>/</i> PROJECTS</span>
      </div>

      <div className={`project-stage${activeProject ? " has-active-project" : ""}`}>
        <div className="project-grid" aria-label="Project case studies">
          {caseStudies.map((project, index) => (
            <article className={`project-card project-card-${index + 1}`} key={project.slug} data-swarm-target>
              <button className="project-card-trigger" type="button" onClick={event => openProject(project, event)} aria-haspopup="dialog" aria-label={`Explore ${project.title} case study`}>
                <span className={`project-card-art art-${project.slug}`} aria-hidden="true">
                  <span className="art-orbit art-orbit-one" />
                  <span className="art-orbit art-orbit-two" />
                  <span className="art-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="art-mark">{projectMark(project.title)}</span>
                  <span className="art-caption">PROJECT VISUAL</span>
                </span>
                <span className="project-card-copy">
                  <span className="project-card-meta"><span>{project.category}</span><span>/{String(index + 1).padStart(2, "0")}</span></span>
                  <span className="project-card-title">{project.title}</span>
                  <span className="project-card-summary">{project.cardSummary}</span>
                  <span className="project-card-bottom">
                    <span>{project.technologies.slice(0, 3).join(" · ")}</span>
                    <span className="project-card-arrow" aria-hidden="true">↗</span>
                  </span>
                </span>
              </button>
            </article>
          ))}
        </div>

        {activeProject && (
          <div className="project-modal-layer" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) closeProject(); }}>
            <div className="project-modal-backdrop" />
            <article className="project-expanded" style={panelStyle} role="dialog" aria-modal="true" aria-labelledby="expanded-project-title">
              <div className="project-expanded-topbar">
                <span className="expanded-brand"><span className="expanded-brand-dot" /> PROJECT ARCHIVE <i>/</i> CASE STUDY</span>
                <div className="expanded-controls">
                  <button type="button" onClick={() => moveProject(-1)} aria-label="Previous project">←</button>
                  <span>{String(caseStudies.findIndex(project => project.slug === activeProject.slug) + 1).padStart(2, "0")} / 05</span>
                  <button type="button" onClick={() => moveProject(1)} aria-label="Next project">→</button>
                  <button className="expanded-close" type="button" onClick={closeProject} aria-label="Close case study">×</button>
                </div>
              </div>

              <div className="project-expanded-body">
                <div className="project-expanded-left">
                  <div className={`expanded-visual art-${activeProject.slug}`}>
                    <span className="expanded-visual-grid" />
                    <span className="expanded-visual-index">{String(caseStudies.findIndex(project => project.slug === activeProject.slug) + 1).padStart(2, "0")}</span>
                    <span className="expanded-visual-mark">{projectMark(activeProject.title)}</span>
                    <span className="expanded-visual-label">{activeSlide === "visual" ? "PROJECT VISUAL / MEDIA SLOT" : activeSlide === "documentation" ? "DOCUMENTATION / MEDIA SLOT" : "SYSTEM WORKFLOW / MEDIA SLOT"}</span>
                  </div>
                  <div className="project-media-browser">
                    <div className="project-media-heading">
                      <span>PROJECT MATERIALS</span>
                      <span>0{slideLabels.findIndex(slide => slide.id === activeSlide) + 1} / 03</span>
                    </div>
                    <div className="project-media-tabs" role="tablist" aria-label="Project materials">
                      {slideLabels.map(slide => (
                        <button key={slide.id} type="button" role="tab" aria-selected={activeSlide === slide.id} className={activeSlide === slide.id ? "is-current" : ""} onClick={() => setActiveSlide(slide.id)}>
                          {slide.label}
                        </button>
                      ))}
                    </div>
                    <p className="project-media-hint">
                      {activeSlide === "visual"
                        ? `Add screenshots, renders, or build photos to portfolio-showcase/${activeProject.slug}/media/.`
                        : activeSlide === "documentation"
                          ? `Add PDFs, diagrams, and technical notes to portfolio-showcase/${activeProject.slug}/docs/.`
                          : "Use this space for architecture diagrams, process flows, or implementation walkthroughs."}
                    </p>
                  </div>
                  <div className="project-tech-dock">
                    <div>
                      <span className="dock-label">TECH STACK</span>
                      <div className="tech-chips">{activeProject.technologies.map(tech => <span key={tech}>{tech}</span>)}</div>
                    </div>
                    <div className="project-action-dock">
                      {activeProject.repository && <a href={activeProject.repository} target="_blank" rel="noopener noreferrer">Repository ↗</a>}
                      <a href={`https://github.com/zoidabyte/personal-website/tree/main/portfolio-showcase/${activeProject.slug}`} target="_blank" rel="noopener noreferrer">Project files ↗</a>
                    </div>
                  </div>
                </div>

                <div className="project-expanded-right">
                  <p className="expanded-eyebrow">{activeProject.category} <span>—</span> CASE STUDY</p>
                  <h3 id="expanded-project-title">{activeProject.title}</h3>
                  <p className="expanded-overview">{activeProject.overview}</p>
                  <div className="expanded-rule" />
                  <section className="expanded-section"><span className="expanded-section-number">01</span><div><h4>The challenge</h4><p>{activeProject.problem}</p></div></section>
                  <section className="expanded-section"><span className="expanded-section-number">02</span><div><h4>Approach</h4><p>{activeProject.approach}</p></div></section>
                  <section className="expanded-section"><span className="expanded-section-number">03</span><div><h4>Capabilities demonstrated</h4><ul>{activeProject.demonstrates.map(item => <li key={item}>{item}</li>)}</ul></div></section>
                  <section className="expanded-section"><span className="expanded-section-number">04</span><div><h4>Contribution</h4><p>{activeProject.contribution}</p></div></section>
                  {activeProject.note && <p className="expanded-verification-note">EDITORIAL CHECK — {activeProject.note}</p>}
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
