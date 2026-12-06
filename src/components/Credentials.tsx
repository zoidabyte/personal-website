import SplitText from "./SplitText";
import { credentials } from "../data/content";

export default function Credentials() {
  return (
    <section className="section" id="credentials">
      <SplitText as="h2" text="Credentials" swarm />
      <div className="creds" data-swarm-target>
        {credentials.map(c => (
          <details key={c.title} open={c.open}>
            <summary>{c.title}</summary>
            <div className="cred-body">
              {c.sections.map((s, i) => (
                <div key={i}>
                  {s.heading && <h3>{s.heading}</h3>}
                  <ul>{s.items.map(it => <li key={it}>{it}</li>)}</ul>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
