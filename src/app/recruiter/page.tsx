import Assistant from "../Assistant";
import { collections, prints, experience } from "../data";
import Header from "./Header";
import { Utilities } from "./Navigation";
import {
  Download,
  Mail,
  Mic,
  Waves,
  ScanEye,
  BookOpen,
  Car,
} from "lucide-react";
import Link from "next/link";
import {
  contact,
  profile,
  education,
  schoolSubjects,
  schoolQualifications,
  icseResult,
  roles,
  projects,
  designs,
  honours,
  interests,
} from "../profile";
import { cases, contributions, matrix, interestsCopy } from "./dossier";
import { MessageForm } from "../message";
import Diagram from "../Diagram";
import s from "./resume.module.css";

const projectIcons = [Mic, Waves, ScanEye, BookOpen, Car];
const projectId = (name: string) =>
  "project-" + name.toLowerCase().replaceAll(" ", "-");

const title = "Arjo Ghosh | Software Developer & AI/ML Enthusiast";
const description =
  "M.Tech student at IIT Bhubaneswar. Explore Arjo Ghosh’s experience in full-stack development, machine learning, computer vision and retrieval systems.";
export const metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, type: "profile", locale: "en_GB" },
};
const results = education.map((e) => e.result.replace("Medalist", "Medallist"));
const ranks = profile.gate.replaceAll("AIR", "All India Rank").split(". ");
const dates = (value: string) =>
  value
    .replace(/^Jun /, "June ")
    .replace(/^Aug /, "August ")
    .replace("Feb ", "February ")
    .replace(/ *– */, " – ");
const study = [
  "My research interests include parallel computing, computer architecture and GPU memory access in machine learning workloads.",
  "My undergraduate work covered programming, data structures, algorithms and software engineering.",
];
const sections = {
  About: "cv-about",
  Journey: "journey",
  Education: "education",
  Experience: "experience",
  Recognition: "recognition",
  Work: "work",
  Skills: "skills",
  Interests: "interests",
  Contact: "professional-contact",
};
function chapter(id: string, label: string) {
  return <h2 id={id}>{label}</h2>;
}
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
    <main className={s.resume} lang="en-GB">
      <Header sections={sections} />
      <div className={s.cover} id="cv-about">
        <div className={s.hero}>
          <div className={s.intro}>
            <div>
              <h1>{profile.name}</h1>
              <p className={s.role}>{profile.role.replace("·", "|")}</p>
              <p className={s.affiliation}>
                {education[0].degree}
                <br />
                {education[0].school}
              </p>
              <p className={s.summary}>
                I develop full-stack applications and machine learning systems.
                My projects use rainfall data to map flood hazards, computer
                vision to estimate collision risk and retrieval-augmented
                generation to answer questions from textbooks. My research
                interests include GPU computing and efficient machine learning.
              </p>
            </div>
          </div>
          <Contact />
          <div className={s.shortcuts}>
            <Utilities email={contact.email} />
            <a href="#research">Research</a>
            <a href="#leadership">Leadership</a>
            <a href="#publication">Publication</a>
            <Link prefetch={false} href="/">
              Return to cinematic portfolio
            </Link>
          </div>
        </div>
      </div>
      <div className={s.chapter}>
        {chapter("journey", "Academic journey")}
        <p>
          During my B.Tech in Information Technology, I built web applications
          and led web development for Bytemonk. At IIT Bhubaneswar, my focus has
          shifted to parallel computing and machine learning systems.
        </p>
      </div>
      <div className={s.chapter}>
        {chapter("education", "Education")}
        <div>
          {education.map((e, i) => (
            <div className={s.entry} key={e.school}>
              {i !== 2 && <time>{dates(e.dates)}</time>}
              <h3>{e.school}</h3>
              {i === 2 ? (
                <>
                  <time>{e.dates.slice(-4)}</time>
                  <h4>{schoolQualifications.isc}</h4>
                  <p className={s.gold}>Percentage: {results[i]}</p>
                  <p>Subjects: {schoolSubjects.isc}</p>
                  <h4>{schoolQualifications.icse}</h4>
                  <p className={s.gold}>Percentage: {icseResult}</p>
                  <p>Subjects: {schoolSubjects.icse}</p>
                </>
              ) : (
                <>
                  <p>
                    {e.degree
                      .replace("M.Tech", "Master of Technology")
                      .replace("B.Tech", "Bachelor of Technology")}
                  </p>
                  <p className={s.gold}>{results[i]}</p>
                  <p>{study[i]}</p>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      {["Work experience", "Technical leadership"].map((label, i) => (
        <div className={s.chapter} key={label}>
          {chapter(i ? "leadership" : "experience", label)}
          <div>
            {roles.slice(i ? 2 : 0, i ? 3 : 2).map((r, j) => (
              <div className={s.entry} key={r.company}>
                <time>{dates(r.dates)}</time>
                <h3>{r.company}</h3>
                <p className={s.gold}>{r.role}</p>
                <ul>
                  {contributions[i ? 2 : j].map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                {experience[i ? 2 : j].source && (
                  <a className={s.source} href={experience[i ? 2 : j].source}>
                    View Python projects on GitHub ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className={s.chapter}>
        {chapter("recognition", "Honours and recognition")}
        <dl>
          <div>
            <dt>Academic distinction</dt>
            <dd>
              {results[1].split(" · ")[1]} in Information Technology,{" "}
              {education[1].school}
            </dd>
          </div>
          <div>
            <dt>GATE Computer Science</dt>
            <dd>{ranks.join(". ")}</dd>
          </div>
          <div>
            <dt>Competitions</dt>
            <dd>
              {honours[1]}. {honours[2]}.
            </dd>
          </div>
          <div>
            <dt>Community service</dt>
            <dd>{honours[0]}</dd>
          </div>
          <div>
            <dt>Leadership</dt>
            <dd>
              <a href="#leadership">
                {roles[2].role}, {roles[2].company}
              </a>
            </dd>
          </div>
          <div>
            <dt>Course recognition</dt>
            <dd>NPTEL Stars for completing five courses</dd>
          </div>
          <div id="publication">
            <dt>Publication</dt>
            <dd>
              <a href="https://scientificvoyage.net/index.php/sv/issue/view/12/15">
                “{honours[3].split(",")[0]}”
              </a>
              . <cite>Scientific Voyage</cite>, vol. 3.
            </dd>
          </div>
        </dl>
      </div>
      <div className={s.chapter}>
        <div id="work" className={s.projectColumn}>
          <div className={s.projectGuide}>
            <h2>Selected projects</h2>
            <div
              className={s.projectIndex}
              role="navigation"
              aria-label="Jump to project"
            >
              {projects.map((project, i) => {
                const Icon = projectIcons[i];
                return (
                  <a key={project.name} href={"#" + projectId(project.name)}>
                    <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                    <span>
                      {project.name}
                      <small>
                        {cases[designs[i].slug as keyof typeof cases].title}
                      </small>
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
        <div>
          {projects.map((p, i) => {
            const design = designs[i],
              item = cases[design.slug as keyof typeof cases];
            return (
              <article
                id={projectId(p.name)}
                tabIndex={-1}
                key={p.name}
                className={s.entry}
              >
                <h3>
                  {p.name}
                  {!p.frontend && " — " + item.title}
                </h3>
                <p>{item.overview}</p>
                <div
                  className={s.stack}
                  role="group"
                  aria-label="Technology stack"
                >
                  {[...p.stack.split(" · "), ...item.extra].map((tool) => (
                    <span key={tool}>{tool}</span>
                  ))}
                </div>
                <details>
                  <summary>Technical approach and implementation</summary>
                  <h4>Problem</h4>
                  <p>{item.problem}</p>
                  <h4>Technical approach</h4>
                  <p>{item.approach}</p>
                  <h4>Key implementations</h4>
                  <ul>
                    {item.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <h4>Limitations and future work</h4>
                  <p>{item.scope}</p>
                </details>
                <details>
                  <summary>System architecture diagram</summary>
                  <Diagram steps={design.steps} />
                  <p>{item.architecture}</p>
                </details>
                <div
                  className={s.links}
                  role="group"
                  aria-label={p.name + " resources"}
                >
                  {p.screenshot && <a href={p.screenshot}>View screenshot ↗</a>}
                  <a href={p.github}>
                    GitHub{p.frontend ? " · Backend" : ""} ↗
                  </a>
                  {p.frontend && <a href={p.frontend}>Frontend ↗</a>}
                  <a href={p.github + "#readme"}>Documentation ↗</a>
                  {p.demo && <a href={p.demo}>Live demo ↗</a>}
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <div className={s.chapter}>
        {chapter("skills", "Technical skills")}
        <dl>
          {matrix.map((g) => (
            <div key={g.name}>
              <dt>{g.name}</dt>
              <dd>
                {g.tools}
                {g.example && (
                  <a className={s.example} href={"#" + projectId(g.example)}>
                    {g.example} ↑
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={s.chapter}>
        {chapter("research", "Research interests")}
        <div className={s.entry}>
          <h3>High-performance computing</h3>
          <p>
            I am interested in how GPU memory access and parallel execution
            affect the efficiency of machine learning systems.
          </p>
          <h3>Intelligent systems</h3>
          <p>
            I would like to investigate how vision systems estimate uncertainty,
            how agents decide when to ask for clarification and how passage
            retrieval affects the accuracy of generated answers.
          </p>
        </div>
      </div>
      <div className={s.chapter}>
        {chapter("interests", "Beyond engineering")}
        <dl>
          {interests.map(([name], i) => (
            <div key={name}>
              <dt>{name.replace(" & ", " and ")}</dt>
              <dd>
                {interestsCopy[i]}
                {i === 1 && (
                  <details className={s.gallery}>
                    <summary>Selected photographs</summary>
                    <div>
                      {collections[i].map((index) => {
                        const photo = prints[index];
                        return (
                          <a
                            key={photo.src}
                            href={photo.url}
                            title="View photograph on Instagram"
                          >
                            {/* Static thumbnails are already compressed. */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              loading="lazy"
                              width="108"
                              height="86"
                              src={photo.thumb}
                              alt={photo.alt}
                            />
                          </a>
                        );
                      })}
                    </div>
                  </details>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={s.chapter}>
        {chapter("professional-contact", "Professional contact")}
        <div>
          <p>
            For software engineering opportunities, AI/ML projects or research
            collaborations, please contact me by email or use the form below.
          </p>
          <Contact />
          <MessageForm professional />
          <div className={s.shortcuts}>
            <a href="#cv-about">Back to top ↑</a>
            <Link prefetch={false} href="/">
              Return to cinematic portfolio
            </Link>
          </div>
        </div>
      </div>
      <div className={s.ai}>
        <Assistant professional />
      </div>
    </main>
  );
}
