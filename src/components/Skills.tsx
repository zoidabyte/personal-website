import SplitText from "./SplitText";
import { skills } from "../data/content";

type Row = { label: string; items: string };
const Stack = ({ rows }: { rows: Row[] }) => (
  <dl className="stack" data-swarm-target>
    {rows.map(r => <div key={r.label}><dt>{r.label}</dt><dd>{r.items}</dd></div>)}
  </dl>
);

export default function Skills() {
  return (
    <section className="section" id="skills">
      <SplitText as="h2" text="Skills" swarm />
      <h3 className="group" data-swarm-target>{skills.languagesTitle}</h3>
      <Stack rows={skills.languages} />
      <h3 className="group" data-swarm-target>{skills.stackTitle}</h3>
      <Stack rows={skills.stack} />
    </section>
  );
}
