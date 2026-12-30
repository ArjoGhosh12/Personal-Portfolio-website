import {
  education,
  schoolSubjects,
  schoolQualifications,
  icseResult,
} from "./profile";
import Assistant from "./Assistant";
import { Hall } from "./hall";
import { MessageForm } from "./message";
import {
  Award,
  Trophy,
  Medal,
  GraduationCap,
  Star,
  BookOpen,
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  Download,
  Sunset,
} from "lucide-react";
import {
  contact,
  introductions,
  milestones,
  experience,
  interests,
  storyChapters,
  internshipProjects,
  recognition,
} from "./data";
import { Controls, Lab, Universe, PrintViewer, AwardDetails } from "./ui";

const roles = [
  "Software Developer",
  "AI/ML Enthusiast",
  "Creative Developer",
  "UI/UX Designer",
  "Full-Stack Developer",
  "Photographer",
];

function ParticleText({ children }: { children: string }) {
  return <span className="particleText">{children}</span>;
}
function Heading({ index, title }: { index: string; title: string }) {
  return (
    <>
      <span className="label">{index}</span>
      <h2>
        {title === "Recognition" ||
        title === "Experience" ||
        title === "My Journey" ? (
          <ParticleText>{title}</ParticleText>
        ) : (
          title.split(" ").map((w, i) => <span key={i}>{w} </span>)
        )}
      </h2>
    </>
  );
}
function ChapterIntro({ room }: { room: keyof typeof introductions }) {
  const [title, ...paragraphs] = introductions[room];
  return (
    <div className="chapterIntro">
      <p className="chapterLine">
        {title.split(" ").map((word, i) => (
          <span key={i}>{word} </span>
        ))}
      </p>
      <div>
        {paragraphs.map((copy) => (
          <p key={copy}>{copy}</p>
        ))}
      </div>
    </div>
  );
}
function Resume() {
  return (
    contact.resume && (
      <a href={contact.resume} download>
        <Download size={17} />
        Download Résumé
      </a>
    )
  );
}
export default function Home() {
  return (
    <main>
      <Controls />
      <Assistant />
      <section id="home">
        <div className="opening">
          <div className="heroText">
            <span className="label heroEyebrow">Kolkata,West Bengal</span>
            <h1 className="heroName">
              <span className="heroGreeting">I’m</span>{" "}
              ARJO GHOSH
            </h1>
            <p className="role heroRole">
              <span className="iam">I am</span>{" "}
              <span className="sr-only">{roles.join(", ")}</span>
              <span className="roles" aria-hidden="true">
                {roles.map((role, index) => (
                  <span key={role} style={{ animationDelay: index * 3 + "s" }}>
                    {role}
                  </span>
                ))}
              </span>
            </p>
            <p className="intro">
              Building intelligent systems, exploring emerging technologies and
              solving meaningful problems through software engineering.
            </p>
            <div className="actions">
              <a className="primary" href="#work">
                Explore My Work <ArrowDownRight size={19} />
              </a>
              <span className="resumeAction">
                <Resume />
              </span>
            </div>
          </div>
          <div className="foot">
            <a href="#about">
              <span className="circle">
                <ArrowDown size={17} />
              </span>
              Scroll to explore
            </a>
            <div className="timeControl">
              <Sunset size={18} color="var(--accent)" aria-hidden="true" />
              <span id="phase" aria-hidden="true">
                Golden Hour
              </span>
              <input
                id="lightTime"
                type="range"
                min="0"
                max="100"
                defaultValue="0"
                aria-label="Time of day"
              />
            </div>
          </div>
        </div>
      </section>
      <section id="about" className="chapter">
        <Heading
          index="01 / My Story"
          title="A journey shaped by curiosity, consistency and ambition."
        />
        <div className="storyChapters">
          {storyChapters.map(({ title, lines }, i) => (
            <div className="passage" key={title}>
              <div className="aside">
                <small>0{i + 1} / 04</small>
                <h3>{title}</h3>
              </div>
              <div className="story">
                {lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
          ))}
          <a href="#education">
            Explore my education <ArrowDown size={16} />
          </a>
        </div>
      </section>
      <section className="chapter" id="journey">
        <Heading index="02 / Education" title="My Journey" />
        <div className="timeline">
          {milestones.map(([year, title, degree, place, copy], i) => (
            <div className="stop" key={year}>
              <span className="milestoneNumber">0{i + 1}</span>
              <div>
                <small>{year}</small>
                <h3>{title}</h3>
                <h4>{degree}</h4>
                {place && <p>{place}</p>}
                <p>{copy}</p>
              </div>
            </div>
          ))}
        </div>
        <section id="education" aria-labelledby="education-title">
          <h2 id="education-title">
            <span>Education</span>
          </h2>
          {education.map((entry, index) => (
            <div className="academicRow" key={entry.school}>
              <div>
                <small>{index === 2 ? "School education" : entry.dates}</small>
                <h3>{entry.school}</h3>
              </div>
              {index === 2 ? (
                <div>
                  <h4>
                    {schoolQualifications.isc} · {entry.dates.slice(-4)}
                  </h4>
                  <strong>{entry.result}</strong>
                  <p>{schoolSubjects.isc}</p>
                  <h4>{schoolQualifications.icse}</h4>
                  <strong>{icseResult}</strong>
                  <p>{schoolSubjects.icse}</p>
                </div>
              ) : (
                <div>
                  <h4>{entry.degree}</h4>
                  <strong>
                    {entry.result.replace("Medalist", "Medallist")}
                  </strong>
                </div>
              )}
            </div>
          ))}
        </section>
      </section>
      <section className="chapter" id="experience">
        <Hall room="experience" />
        <Heading index="03 / Practice" title="Experience" />
        <ChapterIntro room="experience" />
        <div className="timeline">
          {experience.map(
            ({
              company,
              designation,
              type,
              location,
              duration,
              technologies,
              contributions,
              related,
              projectLabel,
              responsibilities,
              source,
              logo,
            }) => {
              const body = [responsibilities, contributions].filter(Boolean);
              const context = [designation, duration, location]
                .filter(Boolean)
                .join(" · ");
              const title = (
                <>
                  <small>{type}</small>
                  <span>
                    {logo && (
                      <span
                        className="companyMark"
                        style={{ backgroundImage: "url(" + logo + ")" }}
                      />
                    )}
                    {company}
                  </span>
                </>
              );
              return body.length || source ? (
                <details
                  key={company}
                  open
                  className={
                    type === "Technical leadership" ? "leadership" : ""
                  }
                >
                  <summary>{title}</summary>
                  {context && <p className="postContext">{context}</p>}
                  {body.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  {technologies && <p className="postTools">{technologies}</p>}
                  {related.length > 0 && (
                    <div className="internships">
                      <small>{projectLabel}</small>
                      {related.map(({ name, repo, copy }) => (
                        <div key={repo}>
                          <a href={contact.github + "/" + repo}>
                            {name}
                            <ArrowUpRight size={16} />
                          </a>
                          <p>{copy}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {source && (
                    <div className="internships">
                      {internshipProjects.map(
                        ([name, tools, description, file]) => (
                          <div key={file}>
                            <small>{tools}</small>
                            <a href={source + "/blob/main/" + file}>
                              {name} <ArrowUpRight size={17} />
                            </a>
                            <p>{description}</p>
                          </div>
                        ),
                      )}
                      <a href={source}>
                        View repository <ArrowUpRight size={16} />
                      </a>
                    </div>
                  )}
                </details>
              ) : (
                <div key={company} className="entry">
                  {title}
                </div>
              );
            },
          )}
        </div>
      </section>
      <section className="chapter" id="recognition">
        <Hall room="recognition" />
        <Heading index="04 / Honours & publication" title="Recognition" />
        <ChapterIntro room="recognition" />
        <ol className="honours">
          {recognition.map(([category, name, detail], i) => {
            const Icon = [Award, Trophy, Medal, GraduationCap, Star, BookOpen][
              i
            ];
            return (
              <li key={category}>
                <div className="awardMark">
                  <Icon size={33} strokeWidth={1.25} aria-hidden="true" />
                  <span>0{i + 1}</span>
                </div>
                <small>{category}</small>
                <h3>
                  <ParticleText>{name}</ParticleText>
                </h3>
                <AwardDetails name={name} detail={detail} index={i} />
              </li>
            );
          })}
        </ol>
        <a href={contact.linkedin}>
          View LinkedIn profile <ArrowUpRight size={16} />
        </a>
      </section>
      <section className="chapter" id="work">
        <Hall room="work" />
        <Heading index="05 / The laboratory" title="Selected Projects" />
        <ChapterIntro room="work" />
        <Lab />
      </section>
      <section className="chapter" id="skills">
        <Hall room="skills" />
        <Heading index="06 / Technology orbit" title="Technical Skills" />
        <ChapterIntro room="skills" />
        <Universe />
      </section>
      <section className="chapter" id="interests">
        <Hall room="interests" />
        <Heading index="07 / Interests" title="Beyond Engineering" />
        <ChapterIntro room="interests" />
        <div className="gallery">
          {interests.map(([name, copy, second], i) => (
            <PrintViewer key={name} collection={i}>
              <small>
                0{i + 1} /{" "}
                {["The film reel", "Through my lens", "Around the world"][i]}
              </small>
              <h3>{name}</h3>
              <p>{copy}</p>
              <p>{second}</p>
            </PrintViewer>
          ))}
        </div>
      </section>
      <section id="contact" className="chapter">
        <span className="label">08 / Correspondence</span>
        <h2>
          <ParticleText>Get in Touch</ParticleText>
        </h2>
        <ChapterIntro room="contact" />
        <MessageForm />
        <div className="actions">
          {contact.email && (
            <a href={"mailto:" + contact.email}>
              {contact.email} <ArrowUpRight />
            </a>
          )}
          <a href={contact.github}>
            GitHub <ArrowUpRight />
          </a>
          {contact.linkedin && (
            <a href={contact.linkedin}>
              LinkedIn <ArrowUpRight />
            </a>
          )}
          <Resume />
        </div>
        <footer id="footer" className="foot">
          <div className="credit">
            <strong>© 2026 Arjo Ghosh. All rights reserved.</strong>
            <details className="credits">
              <summary>Image credits</summary>
              <div>
                <a href="https://www.instagram.com/arjo_captures/">
                  Gallery · Arjo Ghosh
                </a>
                {/* <a href="https://commons.wikimedia.org/wiki/File:Victoria_Memorial_Hall_with_its_reflection_at_Kolkata.jpg">
                  Victoria Memorial · Amitabha Gupta
                </a> */}
                <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                  Adapted lighting &amp; reflections · CC BY-SA 4.0
                </a>
              </div>
            </details>
          </div>
          <a href="#home">
            Back to top <ArrowUp size={18} />
          </a>
        </footer>
      </section>
    </main>
  );
}
