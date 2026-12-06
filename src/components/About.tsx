import SplitText from "./SplitText";
import Typed from "./Typed";
import { about } from "../data/content";

export default function About() {
  return (
    <section className="section" id="about">
      <SplitText as="h2" text="About me" swarm />
      <div className="about-grid">
        <div className="prose">
          {about.paragraphs.map(p => <Typed key={p} as="p" text={p} />)}
        </div>
        <div className="looking" data-swarm-target>
          <h3>{about.lookingTitle}</h3>
          <p>{about.looking}</p>
          <a className="text-link" href="#contact">Get in touch</a>
        </div>
      </div>

      <h3 className="group" data-swarm-target>{about.bringTitle}</h3>
      <ul className="bring">
        {about.bring.map(b => <li key={b.title} data-swarm-target><h3>{b.title}</h3><p>{b.text}</p></li>)}
      </ul>
    </section>
  );
}
