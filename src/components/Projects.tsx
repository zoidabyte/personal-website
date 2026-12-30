import { useEffect, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import SplitText from "./SplitText";
import { caseStudies, type CaseStudy } from "../data/caseStudies";

type Origin = { x: number; y: number; sx: number; sy: number; left: number; top: number; width: number; height: number };
type ProjectPhase = "zoom" | "detail";
type Slide = "visual" | "documentation" | "workflow";

const slideLabels: { id: Slide; number: string; label: string; description: string }[] = [
  { id: "visual", number: "01", label: "Visuals", description: "Interface previews, renders, and project imagery." },
  { id: "documentation", number: "02", label: "Docs", description: "Supporting documentation and technical references." },
  { id: "workflow", number: "03", label: "Workflow", description: "System flow, implementation, and process overview." },
];

const getProjectMark = (title: string) => {
  if (title === "FLOODNAV 2.0") return "≈";
  if (title === "Bench") return "⌘";
  if (title === "Pocket Budget") return "₱";
  if (title === "Computer Laboratory Inventory System") return "▦";
  return "⌬";
};

function ProjectArtwork({
  title,
  index,
  variant = "visual",
  compact = false,
}: {
  title: string;
  index: number;
  variant?: Slide;
  compact?: boolean;
}) {
  return (
    <div
      className={`project-artwork project-artwork-${variant}${compact ? " is-compact" : ""}`}
      aria-label={`${title} project preview`}
      role="img"
    >
      <div className="artwork-window">
        <div className="artwork-window-bar">
          <span /><span /><span />
          <i>{title}</i>
        </div>
        <div className="artwork-window-body">
          <div className="artwork-sidebar">
            <b />
            <i /><i /><i /><i />
          </div>
          <div className="artwork-content">
            <div className="artwork-heading-line" />
            {variant === "documentation" ? (
              <>
                <div className="artwork-document-title" />
                <div className="artwork-document-lines"><i /><i /><i /><i /><i /></div>
                <div className="artwork-document-block" />
              </>
            ) : variant === "workflow" ? (
              <div className="artwork-flow">
                <i /><b /><i /><b /><i />
              </div>
            ) : (
              <>
                <div className="artwork-metrics"><i /><i /><i /></div>
                <div className="artwork-chart"><i /><i /><i /><i /><i /><i /><i /></div>
                <div className="artwork-data-lines"><i /><i /><i /></div>
              </>
            )}
          </div>
        </div>
      </div>
      <span className="artwork-watermark">{getProjectMark(title)}</span>
      <span className="artwork-index">{String(index).padStart(2, "0")}</span>
    </div>
  );
}

export default function Projects() {
  const [activeProject, setActiveProject] = useState<CaseStudy | null>(null);
  const [origin, setOrigin] = useState<Origin>({ x: 0, y: 0, sx: 0.2, sy: 0.2, left: 0, top: 0, width: 0, height: 0 });
  const [phase, setPhase] = useState<ProjectPhase>("zoom");
  const [activeSlide, setActiveSlide] = useState<Slide>("visual");

  const activeIndex = activeProject
    ? Math.max(0, caseStudies.findIndex(project => project.slug === activeProject.slug))
    : 0;

  const closeProject = () => setActiveProject(null);

  const openProject = (project: CaseStudy, event: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const isNarrow = window.innerWidth <= 680;
    const isTiny = window.innerWidth <= 390;
    const maxWidth = window.innerWidth * (isNarrow ? 0.86 : 0.6);
    const maxHeight = window.innerHeight * (isTiny ? 0.56 : isNarrow ? 0.48 : 0.64);
    const aspectRatio = rect.width / rect.height;
    const targetWidth = Math.min(maxWidth, maxHeight * aspectRatio);
    const targetHeight = targetWidth / aspectRatio;
    const targetLeft = (window.innerWidth - targetWidth) / 2;
    const targetTop = (window.innerHeight - targetHeight) / 2;

    setOrigin({
      x: rect.left - targetLeft,
      y: rect.top - targetTop,
      sx: rect.width / targetWidth,
      sy: rect.height / targetHeight,
      left: targetLeft,
      top: targetTop,
      width: targetWidth,
      height: targetHeight,
    });
    setActiveSlide("visual");
    setPhase("zoom");
    setActiveProject(project);
  };

  useEffect(() => {
    if (!activeProject || phase !== "zoom") return;
    if (document.documentElement.classList.contains("reduced")) {
      setPhase("detail");
      return;
    }
    const timeout = window.setTimeout(() => setPhase("detail"), 820);
    return () => window.clearTimeout(timeout);
  }, [activeProject, phase]);

  useEffect(() => {
    if (!activeProject) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProject();
      if (phase === "detail" && event.key === "ArrowRight") {
        setActiveSlide(current => slideLabels[(slideLabels.findIndex(slide => slide.id === current) + 1) % slideLabels.length].id);
      }
      if (phase === "detail" && event.key === "ArrowLeft") {
        setActiveSlide(current => slideLabels[(slideLabels.findIndex(slide => slide.id === current) + slideLabels.length - 1) % slideLabels.length].id);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeProject, phase]);

  const moveProject = (direction: -1 | 1) => {
    if (!activeProject || caseStudies.length < 2) return;
    const nextIndex = (activeIndex + direction + caseStudies.length) % caseStudies.length;
    setActiveProject(caseStudies[nextIndex]);
    setActiveSlide("visual");
  };

  const zoomStyle = {
    "--origin-x": `${origin.x}px`,
    "--origin-y": `${origin.y}px`,
    "--origin-sx": origin.sx,
    "--origin-sy": origin.sy,
    "--zoom-left": `${origin.left}px`,
    "--zoom-top": `${origin.top}px`,
    "--zoom-width": `${origin.width}px`,
    "--zoom-height": `${origin.height}px`,
  } as CSSProperties;

  return (
    <section className="section projects-section" id="projects">
      <div className="projects-heading-row">
        <div>
          <p className="projects-kicker">Selected work / 01—{String(caseStudies.length).padStart(2, "0")}</p>
          <SplitText as="h2" text="Selected projects" swarm />
          <p className="projects-intro">
            A collection of systems, tools, and research projects. Select a card to inspect the work behind it.
          </p>
        </div>
        <span className="projects-count">
          {String(caseStudies.length).padStart(2, "0")} <i>/</i> PROJECTS
        </span>
      </div>

      <div className={`project-stage${activeProject ? " has-active-project" : ""}`}>
        <div className="project-grid" aria-label="Project case studies">
          {caseStudies.map((project, index) => (
            <article className={`project-card project-card-${index + 1}`} key={project.slug} data-swarm-target>
              <button
                className="project-card-trigger"
                type="button"
                onClick={event => openProject(project, event)}
                aria-haspopup="dialog"
                aria-label={`Explore ${project.title} case study`}
              >
                <span className={`project-card-art art-${project.slug}`} aria-hidden="true">
                  <ProjectArtwork title={project.title} index={index + 1} compact />
                  <span className="art-caption">PROJECT / {String(index + 1).padStart(2, "0")}</span>
                </span>
                <span className="project-card-copy">
                  <span className="project-card-meta">
                    <span>{project.category}</span>
                    <span>/{String(index + 1).padStart(2, "0")}</span>
                  </span>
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
          <div
            className={`project-modal-layer is-${phase}`}
            role="presentation"
            onMouseDown={event => {
              if (event.target === event.currentTarget) closeProject();
            }}
          >
            <div className="project-modal-backdrop" onMouseDown={closeProject} />

            {phase === "zoom" ? (
              <div className="project-zoom-scene" role="dialog" aria-modal="true" aria-label={`${activeProject.title} project preview`}>
                <div className="project-zoom-rings project-zoom-rings-one" />
                <div className="project-zoom-rings project-zoom-rings-two" />
                <div className="project-zoom-rings project-zoom-rings-three" />
                <div className="project-zoom-rays" />
                <article className={`project-zoom-card art-${activeProject.slug}`} style={zoomStyle}>
                  <div className="project-zoom-art">
                    <ProjectArtwork title={activeProject.title} index={activeIndex + 1} />
                  </div>
                  <div className="project-zoom-copy">
                    <span className="project-zoom-kicker">
                      {String(activeIndex + 1).padStart(2, "0")} / {String(caseStudies.length).padStart(2, "0")} · {activeProject.category}
                    </span>
                    <h3>{activeProject.title}</h3>
                    <p>{activeProject.cardSummary}</p>
                    <span className="project-zoom-loading"><i /> EXPANDING PROJECT DETAILS</span>
                  </div>
                </article>
              </div>
            ) : (
              <article className="project-expanded" role="dialog" aria-modal="true" aria-labelledby="expanded-project-title">
                <div className="project-expanded-topbar">
                  <div className="expanded-breadcrumb">
                    <button type="button" onClick={closeProject} className="expanded-back">← <span>Back to Projects</span></button>
                    <span className="expanded-breadcrumb-divider">/</span>
                    <span className="expanded-breadcrumb-current">
                      {String(activeIndex + 1).padStart(2, "0")} / {activeProject.title} · Case Study
                    </span>
                  </div>
                  <div className="expanded-controls">
                    <button type="button" onClick={() => moveProject(-1)} aria-label="Previous project" disabled={caseStudies.length < 2}>←</button>
                    <span>{String(activeIndex + 1).padStart(2, "0")} / {String(caseStudies.length).padStart(2, "0")}</span>
                    <button type="button" onClick={() => moveProject(1)} aria-label="Next project" disabled={caseStudies.length < 2}>→</button>
                    <button className="expanded-close" type="button" onClick={closeProject} aria-label="Close case study">×</button>
                  </div>
                </div>

                <div className="project-expanded-body">
                  <div className="project-expanded-left">
                    <div className={`expanded-visual art-${activeProject.slug}`}>
                      <ProjectArtwork title={activeProject.title} index={activeIndex + 1} variant={activeSlide} />
                      <span className="expanded-visual-label">
                        {activeSlide === "visual" ? "PROJECT VISUAL" : activeSlide === "documentation" ? "DOCUMENTATION PREVIEW" : "SYSTEM WORKFLOW"}
                      </span>
                    </div>

                    <div className="project-media-browser">
                      <div className="project-media-heading">
                        <span>PROJECT MATERIALS</span>
                        <span>{slideLabels.find(slide => slide.id === activeSlide)?.number} / 03</span>
                      </div>
                      <div className="project-media-carousel" role="tablist" aria-label="Project materials">
                        {slideLabels.map(slide => (
                          <button
                            key={slide.id}
                            type="button"
                            role="tab"
                            aria-selected={activeSlide === slide.id}
                            className={`media-thumb${activeSlide === slide.id ? " is-current" : ""}`}
                            onClick={() => setActiveSlide(slide.id)}
                          >
                            <span className={`media-thumb-art media-thumb-art-${slide.id}`}>
                              <i /><i /><i /><i />
                            </span>
                            <span className="media-thumb-copy">
                              <b>{slide.number}</b>
                              <span>{slide.label}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="project-media-hint">
                        {slideLabels.find(slide => slide.id === activeSlide)?.description}
                      </p>
                    </div>

                    <div className="project-tech-dock">
                      <div className="project-tech-group">
                        <span className="dock-label">TECH STACK</span>
                        <div className="tech-chips">
                          {activeProject.technologies.map(tech => <span key={tech}>{tech}</span>)}
                        </div>
                      </div>
                      <div className="project-action-dock" aria-label="Project links">
                        {activeProject.repository && (
                          <a href={activeProject.repository} target="_blank" rel="noopener noreferrer" aria-label="Open repository">
                            <span className="action-glyph">⌘</span><span>Repository</span><b>↗</b>
                          </a>
                        )}
                        <a
                          href={`https://github.com/zoidabyte/personal-website/tree/main/portfolio-showcase/${activeProject.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open project files"
                        >
                          <span className="action-glyph">▤</span><span>Project files</span><b>↗</b>
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="project-expanded-right">
                    <p className="expanded-eyebrow">{activeProject.category} <span>—</span> CASE STUDY</p>
                    <h3 id="expanded-project-title">{activeProject.title}</h3>
                    <p className="expanded-overview">{activeProject.overview}</p>
                    <div className="expanded-rule" />
                    <section className="expanded-section">
                      <span className="expanded-section-number">01</span>
                      <div><h4>The problem</h4><p>{activeProject.problem}</p></div>
                    </section>
                    <section className="expanded-section">
                      <span className="expanded-section-number">02</span>
                      <div><h4>Approach</h4><p>{activeProject.approach}</p></div>
                    </section>
                    <section className="expanded-section">
                      <span className="expanded-section-number">03</span>
                      <div><h4>My contribution</h4><p>{activeProject.contribution}</p></div>
                    </section>
                    {activeProject.demonstrates.length > 0 && (
                      <section className="expanded-section">
                        <span className="expanded-section-number">04</span>
                        <div>
                          <h4>Capabilities demonstrated</h4>
                          <ul>{activeProject.demonstrates.map(item => <li key={item}>{item}</li>)}</ul>
                        </div>
                      </section>
                    )}
                    {activeProject.note && (
                      <p className="expanded-verification-note">EDITORIAL NOTE — {activeProject.note}</p>
                    )}
                  </div>
                </div>
              </article>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
