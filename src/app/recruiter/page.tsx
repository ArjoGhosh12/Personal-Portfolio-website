import RecruiterSwitch from "../RecruiterSwitch";
import Elevation from "../MemorialElevation";
import { Download, Mail } from "lucide-react";
import Link from "next/link";
import {
  contact,
  profile,
  education,
  roles,
  projects,
  designs,
  skillGroups,
  honours,
} from "../profile";
import Assistant from "../Assistant";
import Diagram from "../Diagram";
import s from "./resume.module.css";

export const metadata = {
  title: "Arjo Ghosh · Recruiter Mode",
  description: profile.summary,
};
function Contact() {
  return (
    <div className={s.links}>
      <a href={contact.resume} download>
        <Download size={16} aria-hidden="true" /> Download Résumé
      </a>
      <a href={contact.github}>GitHub ↗</a>
      <a href={contact.linkedin}>LinkedIn ↗</a>
      <a href={"mailto:" + contact.email}>
        <Mail size={16} aria-hidden="true" />
        {contact.email}
      </a>
    </div>
  );
}
export default function Recruiter() {
  return (
    <main className={s.resume}>
      <div className={s.mast}>
        <RecruiterSwitch enabled />
        <Assistant inline />
      </div>
      <div className={s.intro}>
        <div>
          <h1>{profile.name}</h1>
          <p className={s.role}>{profile.role}</p>
          <p className={s.summary}>{profile.summary}</p>
        </div>
        <svg
          className={s.engraving}
          viewBox="224 12 618 326"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <Elevation />
        </svg>
      </div>
      <Contact />
      <div className={s.chapter}>
        <h2>Education</h2>
        <div>
          {education.map((e) => (
            <div className={s.entry} key={e.degree}>
              <time>{e.dates}</time>
              <h3>{e.degree}</h3>
              <p>{e.school}</p>
              <p className={s.gold}>{e.result}</p>
            </div>
          ))}
        </div>
      </div>
      {["Experience", "Leadership"].map((label, i) => (
        <div key={label} className={s.chapter}>
          <h2>{label}</h2>
          <div>
            {roles.slice(i ? 2 : 0, i ? 3 : 2).map((r) => (
              <div className={s.entry} key={r.company}>
                <time>{r.dates}</time>
                <h3>{r.company}</h3>
                <p className={s.gold}>{r.role}</p>
                <p>{r.description}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className={s.chapter}>
        <h2 id="skills">Technical skills</h2>
        <dl>
          {skillGroups.map((g) => (
            <div key={g.name}>
              <dt>{g.name}</dt>
              <dd>{g.tools.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={s.chapter}>
        <h2>Selected projects</h2>
        <div>
          {projects.map((p, i) => (
            <article key={p.name} className={s.entry}>
              <h3>{p.name}</h3>
              <p className={s.gold}>{p.stack}</p>
              <p>{p.problem}</p>
              <p>{p.architecture}</p>
              {i === 1 && (
                <p>
                  Chamoli research prototype. This system cannot issue reliable
                  emergency forecasts.
                </p>
              )}
              {i === 2 && (
                <p>
                  Experimental visualization only. It is unsuitable for making
                  driving decisions.
                </p>
              )}
              {i === 4 && (
                <p>
                  My contribution was natural language understanding for the
                  team simulator. It does not control a vehicle.
                </p>
              )}
              <details>
                <summary>View implementation diagram</summary>
                <Diagram steps={designs[i].steps} />
                <p>{designs[i].note}</p>
              </details>
              <div className={s.links}>
                <a href={p.github}>GitHub {p.frontend ? "· Backend " : ""}↗</a>
                {p.frontend && <a href={p.frontend}>Frontend ↗</a>}
                {p.demo && <a href={p.demo}>Live demo ↗</a>}
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className={s.chapter}>
        <h2 id="recognition">Achievements &amp; recognition</h2>
        <ul>
          <li className={s.ranks}>{profile.gate}</li>
          {honours.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </div>
      <div className={s.chapter}>
        <h2>Contact</h2>
        <div>
          <Contact />
          <Link prefetch={false} className={s.back} href="/">
            ← Return to Cinematic Portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}
