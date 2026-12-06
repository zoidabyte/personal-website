import { useEffect, useState } from "react";
import Circuit from "./Circuit";
import SocialIcon from "./SocialIcon";
import SplitText from "./SplitText";
import { site, socials, stats } from "../data/content";

export default function Hero() {
  const [photo, setPhoto] = useState(true);          // flips to false if images/eisen.png does not exist yet
  const [resume, setResume] = useState(false);

  // The Resume button appears once public/resume.pdf exists
  useEffect(() => {
    fetch("/resume.pdf", { method: "HEAD" })
      .then(r => { if (r.ok && !(r.headers.get("content-type") ?? "").includes("text/html")) setResume(true); })
      .catch(() => {});
  }, []);

  const lines = site.name.split(" ");
  return (
    <section className="hero">
      <Circuit />
      <div className="giant" aria-hidden="true">MAKER</div>

      <div className="hero-grid">
        <div className="hero-text">
          <p className="status" data-swarm-target><span className="dot" aria-hidden="true" />{site.status}</p>
          <p className="hello" data-swarm-target>Hello, I’m</p>
          <h1 className="name" data-swarm-target aria-label={site.name}>
            {lines.map(l => <span className="line" key={l}><span>{l}</span></span>)}
          </h1>
          <SplitText as="p" className="tagline" text={site.tagline} swarm />
          <p className="subline" data-swarm-target>{site.subline}</p>
          <div className="actions" data-swarm-target>
            <a className="btn btn-primary" href="#projects">View my work</a>
            <a className="btn btn-ghost" href="#contact">Get in touch</a>
            {resume && <a className="btn btn-ghost" href="/resume.pdf" download>Resume</a>}
          </div>
          <ul className="icon-links" data-swarm-target aria-label="Social links">
            {socials.map(s => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label}: ${s.handle}`} title={s.label}><SocialIcon name={s.id} /></a>
              </li>
            ))}
          </ul>
        </div>

        {/* PHOTO: save a portrait (a cutout PNG with a transparent background looks best) as public/images/eisen.png */}
        <div className="portrait" data-swarm-target>
          {photo
            ? <img src="/images/eisen.png" alt={`Portrait of ${site.name}`} onError={() => setPhoto(false)} />
            : <div className="portrait-empty"><span>Your photo goes here<br />public/images/eisen.png</span></div>}
        </div>
      </div>

      <ul className="stats" data-swarm-target>
        {stats.map(s => <li key={s.label}><b>{s.value}</b><span>{s.label}</span></li>)}
      </ul>
    </section>
  );
}
