import {
  contact,
  expertise,
  experience,
  interests,
  milestones,
  projects,
} from "./data.ts";

export const profile = {
  name: "Arjo Ghosh",
  role: "Software Developer · AI/ML Enthusiast",
  summary:
    "I study computer science at IIT Bhubaneswar and build full-stack applications, computer vision pipelines and retrieval systems. I’m interested in how GPU computing can make machine learning more efficient.",
  research:
    "Research interests include GPU computing, parallel execution, memory access, computer architecture, advanced algorithms and efficient machine learning. These are areas of study, not claims of published results.",
  gate: "GATE CS 2026 — AIR 819. GATE CS 2025 — AIR 2313.",
};
const pcmb = "Physics, Chemistry, Mathematics and Biology (PCMB)";
export const schoolSubjects = {
  isc: pcmb,
  icse: pcmb + ", plus Computer Science",
};
export const icseResult = "94.4%";

export const schoolQualifications = {
  isc: "Indian School Certificate (ISC), Class XII",
  icse: "Indian Certificate of Secondary Education (ICSE), Class X",
};

export const education = [
  {
    degree: "M.Tech in Computer Science and Engineering",
    school: milestones[2][3],
    dates: milestones[2][0],
    result: "Current CGPA 9.09/10",
  },
  {
    degree: "B.Tech in Information Technology",
    school: milestones[0][3],
    dates: milestones[0][0],
    result: "CGPA 9.78/10 · Gold Medalist",
  },
  {
    degree: "ISC Class XII",
    school: "Grace Ling Liang English School",
    dates: "2020–2022",
    result: "94.6%",
  },
];
export const roles = [
  {
    company: experience[0].company,
    role: "Software Engineering Intern",
    dates: "Jun 2025 – Feb 2026",
    description:
      "Contributed to full-stack projects, responsive interfaces and APIs in Kolkata. Completed backend development training and was selected for a six-month apprenticeship.",
  },
  {
    company: experience[1].company,
    role: "Python Development Intern",
    dates: "Aug 2023 – Feb 2024",
    description:
      "Built a PDF receipt generator with ReportLab and a voice recorder with PyAudio and wave.",
  },
  {
    company: "Bytemonk · GCECT technical club",
    role: experience[2].designation,
    dates: experience[2].duration,
    description:
      "Led web development for the student community and built websites for college events.",
  },
];
export const honours = [
  "NSS Top Volunteer Award, 2025",
  "First place in the West Bengal state-level inter-college quiz at JW Marriott Kolkata",
  "First prize in the NSS World AIDS Day Quiz",
  "A Comprehension of Sunspots, research article in Scientific Voyage, Volume 3",
  "400+ data structures and algorithms problems solved across LeetCode, Codeforces and GeeksforGeeks",
];
export const skillGroups = [
  ...expertise
    .filter((_, i) => i !== 6)
    .map(({ name, tools }, i) => ({
      name,
      tools: i === 0 ? [...tools, "SQL"] : tools,
    })),
  { name: "Generative AI", tools: ["LLMs", "AI agents", "Groq"] },
  {
    name: "Retrieval-augmented generation",
    tools: ["RAG", "LangChain", "Embeddings", "ChromaDB"],
  },
  {
    name: "Computer science fundamentals",
    tools: ["Operating systems", "DBMS", "Networks", "Computer architecture"],
  },
];
export { designs } from "./designs.ts";
export { contact, interests, projects };
