import {
  contact,
  profile,
  education,
  roles,
  honours,
  projects,
  designs,
  interests,
  skillGroups,
} from "../src/app/profile.ts";
import { mkdir, writeFile } from "node:fs/promises";

const root = new URL("../knowledge-base/", import.meta.url);
await mkdir(new URL("projects/", root), { recursive: true });
const doc = (slug, title, paragraphs, link = contact.resume) =>
  writeFile(
    new URL(slug + ".md", root),
    ["# " + title, "Source: " + link, ...paragraphs].join("\n\n") + "\n",
  );
await doc("profile", "Arjo Ghosh · professional profile", [
  profile.role,
  profile.summary,
  "Featured engineering projects: " +
    projects.map((p) => p.name + " — " + p.title).join(". "),
]);
await doc("education", "Academic journey, qualifications and GATE ranks", [
  ...education.map((e) => [e.degree, e.school, e.dates, e.result].join(" · ")),
  profile.gate,
]);
await doc(
  "experience",
  "Professional experience, internships and leadership",
  roles.map((r) => [r.company, r.role, r.dates, r.description].join(" · ")),
);
await doc(
  "achievements",
  "Awards, achievements and publication",
  [...honours, education[1].degree + " · " + education[1].result, profile.gate],
  "/recruiter#recognition",
);
await doc(
  "skills",
  "Technical skills and tools",
  skillGroups.map((g) => g.name + ": " + g.tools.join(", ")),
  "/recruiter#skills",
);
await doc(
  "research-interests",
  "Research interests and GPU computing",
  [profile.research],
  "#journey",
);
await doc(
  "personal-interests",
  "Beyond engineering",
  interests.map(([name, copy]) => name + " — " + copy),
  "#interests",
);
await doc(
  "contact",
  "Professional contact and public profiles",
  [
    "Email: " + contact.email,
    "LinkedIn: " + contact.linkedin,
    "GitHub: " + contact.github,
    "Résumé: " + contact.resume,
  ],
  "#contact",
);
await doc(
  "faq",
  "Frequently asked questions",
  [
    "Who is Orion AI? Orion AI is the portfolio chatbot for Arjo Ghosh, a software developer and postgraduate student. It answers questions about his work. The Orion Windows desktop assistant is a separate project.",
    "Which projects use machine learning? " +
      projects.map((p) => p.name + " (" + p.stack + ")").join(". "),
    "Where can visitors find the work? The project repositories are linked from Selected Projects and the recruiter page.",
  ],
  "#work",
);
await Promise.all(
  projects.map((p, i) => {
    const d = designs[i];
    return doc(
      "projects/" + d.slug,
      p.name + " — " + p.title,
      [
        p.problem,
        p.build,
        p.architecture,
        d.note,
        p.usage,
        "Technology: " + p.stack,
        "Limitations and future work: " + p.outlook,
        "Implementation: " + p.github + "/blob/HEAD/" + d.file,
        p.frontend && "Frontend: " + p.frontend,
        p.demo && "Demo: " + p.demo,
      ].filter(Boolean),
      p.github,
    );
  }),
);
console.log("Wrote 14 public knowledge documents.");
