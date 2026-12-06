import { useState } from "react";
import SocialIcon from "./SocialIcon";
import SplitText from "./SplitText";
import { site, socials } from "../data/content";

export default function Contact() {
  const [label, setLabel] = useState("Copy email");
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); setLabel("Copied"); }
    catch { setLabel("Copy failed"); }
    setTimeout(() => setLabel("Copy email"), 1800);
  };
  return (
    <section className="section" id="contact">
      <div className="contact-card" data-swarm-target>
        <div className="contact-copy">
          <SplitText as="h2" text="Let’s build something" />
          <p>Got an internship, a project, or a problem worth solving? Send me a message.</p>
          <div className="actions">
            <a className="btn btn-primary" href={`mailto:${site.email}`}>{site.email}</a>
            <button className="btn btn-ghost" type="button" onClick={copy}><span aria-live="polite">{label}</span></button>
          </div>
        </div>
        <ul className="socials">
          {socials.map(s => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer"><SocialIcon name={s.id} /><span className="s-name">{s.label}</span><span className="s-handle">{s.handle}</span></a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
