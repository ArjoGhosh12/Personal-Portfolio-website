export const contact = {
  github: "https://github.com/ArjoGhosh12",
  resume: "/Arjo-Ghosh.pdf",
  email: "arjoghosh123@gmail.com",
  linkedin: "https://www.linkedin.com/in/arjo-ghosh-23bb72254/",
};
export const chapters = [
  "About",
  "Journey",
  "Education",
  "Experience",
  "Recognition",
  "Work",
  "Skills",
  "Interests",
  "Contact",
];
type Exhibit = {
  name: string;
  title: string;
  problem: string;
  build: string;
  architecture: string;
  flow: string[];
  usage: string;
  outlook: string;
  evidence?: string;
  stack: string;
  github: string;
  frontend?: string;
  demo?: string;
  docker?: string[];
  screenshot?: string;
  scene: string;
  visual: 0 | 1 | 2 | 5 | 7;
};
export const projects: Exhibit[] = [
  {
    name: "Orion",
    title: "AI Desktop Assistant",
    visual: 1,
    problem:
      "What if interacting with a computer felt less like operating a machine and more like having a conversation?",
    build:
      "I wanted to set a reminder or ask about a project without leaving my editor. I built Orion around a small voice interface that stays within reach on Windows.",
    architecture:
      "The voice process uses faster-whisper for transcription and sends requests to a local FastAPI service. A router separates direct commands from questions that need Groq. SQLite holds local records. A Chroma index helps retrieve relevant pieces of code. Proposed changes can pass through an approval step before execution.",
    flow: [
      "Microphone",
      "Transcription",
      "Command router",
      "Tool or model",
      "Review",
    ],
    usage:
      "Say “Hey Orion” to give a command, open an application, navigate a browser, manage reminders or interrupt a spoken reply. The floating Dynamic Island shows activity. The dashboard gives a fuller view of the assistant and its tools.",
    outlook:
      "I’d test a wider range of Windows applications. Small text can defeat optical character recognition, and some windows expose only part of their controls to automation.",
    stack: "Python · faster-whisper · Groq · SQLite · Chroma",
    github: contact.github + "/ORION-Your-Personal-AI-Development-Assistant",
    scene: "Voice activity / illustrative waveform",
  },
  {
    name: "FloodWatch",
    title: "Flash Flood Prediction System",
    visual: 0,
    problem:
      "Two villages can receive the same rain and face different hazards. What can the shape of the land tell us about the difference?",
    build:
      "I used Chamoli district in Uttarakhand to explore two timescales. A hillside changes slowly. Rainfall and soil moisture can change in a day. FloodWatch keeps these signals separate until the mapping stage.",
    architecture:
      "I derived slope, flow accumulation, wetness and distance to streams from elevation data, then aggregated them by village. NASA IMERG rainfall and ERA5-Land soil moisture feed a district model. I compared logistic regression, random forest and XGBoost on a chronological split. The API defaults to logistic regression.",
    flow: [
      "Terrain by village",
      "District weather",
      "Model score",
      "Combined hazard",
      "Map",
    ],
    usage:
      "The React dashboard maps relative susceptibility and combined hazard. Village differences come from terrain. The changing weather score is shared across the district.",
    outlook:
      "Verified flood events are scarce and many negative labels are provisional. Local observations and independent validation would be essential before considering any warning use. This prototype cannot issue reliable emergency forecasts.",
    evidence: "Dashboard capture · Chamoli, Uttarakhand",
    stack: "Python · FastAPI · React · XGBoost · Random Forest",
    github:
      contact.github +
      "/Flash-Flood-Prediction-System-for-Hilly-Regions-using-Multi-Source-Data-Theme",
    demo: "https://flash-flood-prediction-system-for-h.vercel.app/",
    docker: ["backend", "frontend"],
    screenshot: "/flood.jpg",
    scene: "Himalayan terrain / illustrative hazard overlay",
  },
  {
    name: "VisionDrive",
    title: "Real-Time ADAS",
    visual: 2,
    problem:
      "A road is constantly changing. How can a single camera tell whether the car ahead is getting closer?",
    build:
      "I built VisionDrive to follow road users across frames. At the same time, a second pipeline follows the lane boundaries so a vehicle can be placed in the context of the road.",
    architecture:
      "YOLO11n locates road users. ByteTrack associates detections across frames. Depth Anything V2 estimates metric depth from one camera. Changes in estimated distance help calculate time to collision. The lane pipeline fits curves to the left and right boundaries, then measures lateral offset and drift.",
    flow: [
      "Video frames",
      "YOLO11n",
      "Track IDs",
      "Depth & motion",
      "Risk overlay",
    ],
    usage:
      "Run a video or camera feed to inspect annotated detections, closing vehicles and lane departure warnings. The example image shows the detector on a KITTI frame.",
    outlook:
      "I’d compare distance estimates against measured depth across lighting conditions. This is an experimental visualization. It is unsuitable for making driving decisions.",
    screenshot: "/visiondrive.jpg",
    evidence: "KITTI sample · YOLO11n predictions",
    stack: "Python · YOLO11n · ByteTrack · KITTI · OpenCV",
    github: contact.github + "/VisionDrive-ADAS",
    scene: "Simulated detections / prototype",
  },
  {
    name: "StudyPal",
    title: "AI Educational Assistant",
    visual: 5,
    problem:
      "What makes an answer useful to a student who has one textbook open and a question about one paragraph?",
    build:
      "I built StudyPal around the chapter a student selects. The first task is to find passages that help answer the question, even when the textbook uses different words.",
    architecture:
      "I split chapter PDFs into passages and encode them with sentence transformers. ChromaDB stores those embeddings. Maximal marginal relevance helps retrieve useful passages without repeating the same explanation. LangChain supplies them to GPT-OSS 120B through Groq.",
    flow: [
      "Chapter PDF",
      "Embeddings",
      "ChromaDB",
      "Passage selection",
      "Groq",
    ],
    usage:
      "The Streamlit interface offers Class 12 biology, physics and chemistry. Choose an available chapter, ask a question, practise with quizzes or look for a related video. Coverage depends on the indexed material.",
    outlook:
      "I’d evaluate which passages each answer depends on and flag questions that the selected chapter cannot resolve. A fluent answer still needs checking against the text.",
    stack: "Streamlit · LangChain · ChromaDB · Groq · RAG",
    github: contact.github + "/StudyPal",
    demo: "https://studypal-a12.streamlit.app/",
    scene: "Chapter retrieval / select a subject",
  },
  {
    name: "Ambiguity-Aware In-Car Copilot",
    title: "Context-aware driving assistant",
    visual: 7,
    problem:
      "“I need tea.” Should the car find a café, suggest a break, or set a reminder?",
    build:
      "I worked on natural language understanding for this team project. My part was to turn an incomplete instruction into possible intentions and identify the details the driver had actually supplied.",
    architecture:
      "The language module supports rules and an optional LLM parser. The team’s decision policy uses context and uncertainty to choose a lookup, clarification or confirmation. A* searches the simulated road network, and a safety check can defer or block a proposed action before the system verifies its result.",
    flow: [
      "Instruction",
      "Intent & entities",
      "Clarification",
      "Plan",
      "Safety check",
    ],
    usage:
      "Set up a simulated vehicle and try an ambiguous request. A follow-up can narrow the goal to a café, after which the assistant can propose a stop for confirmation. The illustration here is a scripted example.",
    outlook:
      "I’d examine how the parser handles corrections halfway through a request. The project simulates actions in Bhubaneswar and does not control a real car.",
    evidence: "Application capture · simulated vehicle setup",
    stack: "Python · React · Leaflet · LLMs · A* · Constraint solving",
    github: contact.github + "/Ambiguity-aware-copilot-backend",
    frontend: contact.github + "/Ambiguity-aware-copilot-frontend",
    demo: "https://ambiguity-aware-copilot-backend-oxt.vercel.app/",
    screenshot: "/copilot.jpg",
    scene: "Traffic simulation / select a route",
  },
];
export const expertise = [
  {
    name: "Programming languages",
    tools: ["C", "C++", "Java", "Python", "JavaScript", "TypeScript", "PHP"],
    note: "I use Python to experiment with data and TypeScript to give an interface a clear contract with its data.",
    work: [0, 1],
  },
  {
    name: "Data structures & algorithms",
    tools: ["Graphs", "A* search", "Ranking", "Constraint solving"],
    note: "A route is a path through a graph. In the Copilot team’s simulator, A* compares possible paths while a separate solver checks charging constraints.",
    work: [4],
  },
  {
    name: "Frontend development",
    tools: ["React", "Next.js", "HTML", "CSS", "Tailwind CSS"],
    note: "I use React for interfaces where a choice in one view needs to make sense in another, such as a village selection and its map.",
    work: [1, 4],
  },
  {
    name: "Backend development",
    tools: ["FastAPI", "REST APIs", "Node.js", "Express.js", "Laravel"],
    note: "A small, well-defined request lets the voice client, dashboard and local tools evolve independently.",
    work: [0, 1],
  },
  {
    name: "AI & machine learning",
    tools: ["Scikit-learn", "XGBoost", "PyTorch", "Random Forest"],
    note: "For time-dependent observations I separate earlier training records from later evaluation data. Otherwise a model can learn from its own future.",
    work: [1],
  },
  {
    name: "Computer vision",
    tools: ["OpenCV", "YOLO11n", "ByteTrack", "Depth Anything V2"],
    note: "I follow an object from one frame to the next to distinguish a passing detection from a sustained change in distance.",
    work: [2],
  },
  {
    name: "Generative AI & retrieval",
    tools: ["LLMs", "RAG", "LangChain", "Embeddings", "AI agents", "MCP"],
    note: "Retrieval gives a model a defined body of evidence, whether that is a chapter from a textbook or a set of source files.",
    work: [3, 0],
  },
  {
    name: "Databases",
    tools: ["SQLite", "ChromaDB", "PostgreSQL", "MySQL", "MongoDB", "Redis"],
    note: "I keep structured records in SQLite and search for semantically similar passages in ChromaDB. The two queries ask different questions.",
    work: [0, 3],
  },
  {
    name: "GPU & high-performance computing",
    tools: ["CUDA", "GPU programming", "Parallel computing"],
    note: "I’m studying how memory access, data transfer and parallel execution affect the cost of a computation.",
    work: [],
  },
  {
    name: "Development & infrastructure",
    tools: ["Git", "GitHub", "Docker", "Linux", "Postman", "Bash"],
    note: "I use Git to trace decisions in the code and Docker to package the FloodWatch API separately from its interface.",
    work: [1],
  },
] satisfies { name: string; tools: string[]; note: string; work: number[] }[];
export const skills = expertise.map(({ name, tools }) => [name, ...tools]);
const highProficiency = new Set([
  "C++", "Python", "JavaScript", "TypeScript", "Graphs", "A* search",
  "React", "Next.js", "HTML", "CSS", "Tailwind CSS", "FastAPI", "REST APIs",
  "Node.js", "Scikit-learn", "Random Forest", "OpenCV", "LLMs", "RAG",
  "Embeddings", "SQLite", "Git", "GitHub", "Postman",
]);

const strongestSkills = new Set(["Python", "React", "HTML", "Git", "GitHub"]);
const developingSkills = new Set([
  "CUDA", "GPU programming", "Parallel computing", "Depth Anything V2",
  "ByteTrack", "Constraint solving", "MCP", "Redis",
]);

export function proficiency(tool: string) {
  if (highProficiency.has(tool)) {
    return `High proficiency · ${strongestSkills.has(tool) ? 9 : 8}/10`;
  }
  return `Medium proficiency · ${developingSkills.has(tool) ? 6 : 7}/10`;
}

export const recognition = [
  [
    "Community service",
    "Top Volunteer Award",
    "The National Service Scheme (NSS) recognized my work as a volunteer. I value this award because it reflects what I gave to a community outside my coursework.",
  ],
  [
    "Inter-college quiz",
    "First place",
    "I placed first in an inter-college quiz at JW Marriott Kolkata, competing with students from across West Bengal. It was a chance to draw on interests well beyond computer science.",
  ],
  [
    "World AIDS Day",
    "First prize",
    "I won first prize in the NSS World AIDS Day Quiz. The occasion gave the questions a particular weight. Accurate information matters when misconceptions carry a human cost.",
  ],
  [
    "NPTEL",
    "Course Topper",
    "NPTEL named me a course topper in The Joy of Computing Using Python. The course gave me a way to practise turning everyday questions into programs.",
  ],
  [
    "Online learning",
    "NPTEL Stars",
    "I earned NPTEL Stars recognition for completing five subjects. This distinction reflects sustained study across courses.",
  ],
  [
    "Research publication",
    "Scientific Voyage",
    "My research article appeared in Scientific Voyage, Volume 3. Writing for a reader made me look again at the steps in an argument that I might otherwise take for granted.",
  ],
] as const;
export const milestones = [
  [
    "2022–2026",
    "The Foundation",
    "Bachelor of Technology in Information Technology",
    "Government College of Engineering and Ceramic Technology, Kolkata",
    "I learned programming, data structures and algorithms, then put them to work in full-stack projects. Leading web development at BytemonkGTC taught me how to build software for a student community.",
  ],
  [
    "2026",
    "The Turning Point",
    "Graduate Aptitude Test in Engineering — Computer Science and Information Technology",
    "",
    "I prepared alongside work and coursework, returning to the computer science fundamentals I found most challenging. AIR 819 opened the door to postgraduate study at IIT Bhubaneswar.",
  ],
  [
    "2026–Present",
    "The Next Horizon",
    "Master of Technology in Computer Science and Engineering",
    "Indian Institute of Technology Bhubaneswar",
    "I’m exploring advanced algorithms, computer architecture and machine learning. I’m particularly interested in how GPUs can make intelligent systems more efficient.",
  ],
];
export const internshipProjects = [
  [
    "PDF receipt generator",
    "ReportLab",
    "Formats the invoice number, customer name and payment amount into a printable PDF named after the invoice.",
    "paymentreciept.py",
  ],
  [
    "Voice recorder",
    "PyAudio · wave",
    "Captures five seconds of mono audio at 44.1 kHz, buffers the samples and saves a 16-bit WAV file.",
    "recordurvoice.py",
  ],
] as const;
const pending = {
  related: [] as { name: string; repo: string; copy: string }[],
  projectLabel: "",
  designation: "",
  duration: "",
  location: "",
  responsibilities: "",
  technologies: "",
  contributions: "",
  logo: "",
  source: "",
};
export const experience = [
  {
    ...pending,
    company: "CodeClouds",
    location: "Kolkata, West Bengal, India",
    type: "Apprenticeship",
    contributions:
      "I began with backend development training at CodeClouds and continued as an apprentice. I learned to follow a request past the point where it leaves the browser. Which service owns the data? What should the caller see if a step fails? Those questions now guide how I read an unfamiliar codebase.",
    projectLabel: "Related personal projects · Backend",
    related: [
      {
        name: "Event-driven commerce",
        repo: "ecommerce-microservices-kafka",
        copy: "Built a NestJS API gateway that publishes orders to Kafka. Separate services handle order events and simulate payment and notification steps.",
      },
      {
        name: "Laravel résumé builder",
        repo: "resume-builder-laravel",
        copy: "Organized the backend around Laravel controllers for résumés, sections and templates, with separate models for education, work experience and projects.",
      },
    ],
  },
  {
    ...pending,
    company: "CipherByte Technologies",
    type: "Internship",
    technologies: "Python · ReportLab · PyAudio · wave",
    contributions:
      "I worked on two small Python programs. A receipt had to keep its figures legible on a printed page. A recorder had to gather a stream of samples and save them as playable audio. Both taught me to judge a program by the file someone opens after it finishes.",
    source: contact.github + "/CBTCIP",
  },
  {
    ...pending,
    company: "BytemonkGTC",
    type: "Technical leadership",
    designation: "Web Development Lead",
    duration: "May 2024 – June 2025",
    responsibilities:
      "I led web development for the student community at GCECT. Building sites for college events taught me to think from a participant’s perspective. Can someone quickly find the venue, understand the challenge and plan their day?",
  },
];
export const storyChapters = [
  {
    title: "The machines that amazed me",
    lines: [
      "As a child, I was fascinated by machines. I could see the parts moving and still wonder how they all knew what to do. Computers amazed me even more. I’d press a key and something would happen on the screen, with almost nothing in between that I could see.",
      "I wanted to understand what happened between that keypress and the result. Somewhere along the way, that curiosity became a dream of my own. One day, I wanted to be the person who could make a computer do something I had imagined.",
      "While studying Information Technology at the Government College of Engineering and Ceramic Technology in Kolkata, I learned to write programs of my own. There was a quiet thrill in watching my instructions come to life. I was finally doing the very thing that had amazed me as a child.",
    ],
  },
  {
    title: "Building for others",
    lines: [
      "The turning point came when I began building for people beyond my classroom. One of those projects was the website for Karmakshetra, our college hackathon. A participant arriving on the page had practical questions. Where do I go? Which problem can my team tackle? How much time do we have? Those questions gave me a much clearer sense of what the website needed to do.",
      "As Web Development Lead at BytemonkGTC, I came to appreciate the responsibility that comes with building for a community. Later, backend training and an apprenticeship at CodeClouds drew my attention to the parts people rarely see, from the way data moves through an application to how services depend on one another.",
    ],
  },
  {
    title: "Choosing to try again",
    lines: [
      "In GATE CS 2025, I secured All India Rank 2313. I was proud of the work behind that result, and I still wanted to know how much further I could go. I decided to give it another year.",
      "The hardest part of a second attempt was finding space for it alongside work and academics. I couldn’t always set aside a long stretch of time. I could return to a difficult topic, work through a problem and come back the next day.",
      "In GATE CS 2026, I secured All India Rank 819. That second attempt opened the door to IIT Bhubaneswar. What I carry with me from that year is the confidence to begin again, even when I know exactly how much work it will take.",
    ],
  },
  {
    title: "What I want to understand",
    lines: [
      "Some of the questions I care about today have no single, certain answer. How might rainfall and soil moisture change the flood risk for a village? When a driver gives an ambiguous instruction, how should a copilot decide whether to act or ask for clarification?",
      "Those questions led me to build FloodWatch and an in-car copilot. Orion, VisionDrive and StudyPal have given me different ways to explore how software can interpret a voice, a moving scene or a student’s question.",
      "Today, I’m pursuing my M.Tech in Computer Science and Engineering at the Indian Institute of Technology Bhubaneswar. I’m studying advanced algorithms, computer architecture, GPU computing and high-performance systems alongside machine learning and agentic AI. I want to understand what it takes to make an intelligent system both useful and efficient.",
      "I often think back to that childhood question. Today I can trace a keypress through layers of software and hardware. And every layer I understand gives me another reason to keep exploring.",
    ],
  },
];
export const prints = [
  [
    "Dgck4mHMdl-",
    "arjo_captures",
    "Festival light",
    "A Durga idol lit in red and gold",
  ],
  [
    "DcFhLBuRLQw",
    "arjo_captures",
    "Before the rain",
    "Ferries on a river beneath dark clouds",
  ],
  [
    "DfpO6FCM6pb",
    "arjo_captures",
    "At the water’s edge",
    "Waves breaking on a rocky coast",
  ],
  [
    "DfRCGu7MyHR",
    "arjo_captures",
    "Under the canopy",
    "A wooden walkway surrounded by tall trees",
  ],
  [
    "DgB_f9HswRv",
    "arjo_captures",
    "Window seat",
    "A wing against the sunset through an aircraft window",
  ],
  [
    "DfG_RnGzY_0",
    "myself_arjo",
    "Yellow in bloom",
    "Arjo beneath a tree covered with yellow flowers",
  ],
  [
    "DgfRhuVC6st",
    "myself_arjo",
    "On the trail",
    "Arjo on stone steps in a forest",
  ],
  [
    "Dgn4S3-E-wT",
    "myself_arjo",
    "Sea breeze",
    "Arjo leaning against a railing above the sea",
  ],
  [
    "De8t05ck4jB",
    "myself_arjo",
    "An afternoon walk",
    "Arjo beside a tree on a shaded path",
  ],
].map(([id, handle, title, alt]) => ({
  thumb: "/assets/instagram/thumbs/" + id + ".webp",
  src: "/assets/instagram/" + id + ".webp",
  handle,
  title,
  alt,
  url: "https://www.instagram.com/" + handle + "/p/" + id + "/",
}));
// Each exhibit has its own sequence and source links.
export const collections = [
  [0, 5, 1, 8, 3],
  prints.flatMap((p, i) => (p.handle === "arjo_captures" ? [i] : [])),
  [4, 2, 7, 3, 6],
];
export const interests = [
  [
    "Cinema & Storytelling",
    "Cinema, to me, is more than a form of entertainment. It is a language of emotions, silences, perspectives and stories that often remain with us long after the screen goes dark.",
    "I find myself fascinated by the way a filmmaker can transform ordinary moments into something deeply memorable, making us see familiar aspects of life through an entirely different lens.",
  ],
  [
    "Photography",
    "Photography offers a reason to slow down and pay attention. It allows ordinary streets, familiar faces, changing skies and seemingly insignificant moments to become fragments of memory.",
    "What appeals to me is not simply capturing what is visible, but preserving something of how a moment felt.",
  ],
  [
    "Travelling",
    "There is something refreshing about stepping beyond familiar surroundings. New places introduce different rhythms of life, unfamiliar perspectives and stories that cannot always be understood through a screen.",
    "For me, travelling is as much about observing and experiencing as it is about reaching a destination.",
  ],
] as const;

export const introductions = {
  experience: [
    "Learning beyond the classroom.",
    "Some lessons arrive through lectures and textbooks. Others reveal themselves in the quiet persistence of debugging a difficult problem, understanding an unfamiliar codebase, or learning to build something that must work beyond the confines of an academic exercise.",
    "My professional experiences have gradually shaped the way I approach software development, teaching me the importance of responsibility, collaboration, technical discipline and continuous learning.",
  ],
  recognition: [
    "Moments that became milestones.",
    "Not every achievement can be measured by a certificate, and not every meaningful experience concludes with an award. Yet certain moments remain memorable because they remind us of the effort, people and circumstances that made them possible.",
    "These recognitions represent different chapters of my academic, technical and personal development.",
  ],
  work: [
    "An idea becomes meaningful when it is built.",
    "Most of the things I build begin with a question. Sometimes the question emerges from an everyday inconvenience. Sometimes it comes from a larger problem that deserves a better technological response.",
    "These projects represent my attempts to explore such questions through software engineering, artificial intelligence, experimentation and practical implementation.",
  ],
  skills: [
    "Different tools. A common purpose.",
    "Programming languages, frameworks and algorithms are different ways of expressing an idea. What interests me most is understanding which combination of tools can turn a difficult problem into a system that is reliable, understandable and useful.",
  ],
  interests: [
    "Not everything meaningful can be written in code.",
    "Technology occupies a significant part of my life, but it is certainly not the entirety of it.",
    "Away from the structure of algorithms and the precision of software systems, I find myself drawn to experiences that offer something different. Stories that stay with us, photographs that preserve fleeting moments, and places that remind us how much of the world remains unexplored.",
  ],
  contact: [
    "Until our paths cross.",
    "There is always another problem worth understanding, another idea worth exploring, and something new to learn.",
    "Whether it is a conversation about software engineering, artificial intelligence, research, collaboration, or simply a shared curiosity about the world, I would be glad to hear from you.",
  ],
} as const;

// Category descriptions cover tools that work together in the same pipeline.
export const toolNotes: Record<string, string> = {
  C: "In C, I have to account for where a value lives and how long it stays there. That makes memory a concrete part of the algorithm.",
  "C++":
    "I use C++ to think about the cost of a data structure, from allocating its elements to traversing them.",
  Java: "In Java, I practise describing what an object promises to do through its interface.",
  Python:
    "Python lets me follow data from a rainfall table to a trained model, or from a camera frame to an annotated image.",
  JavaScript:
    "I use JavaScript to make the interface respond as a person moves through a map or changes a setting.",
  TypeScript:
    "I used TypeScript here to keep the project records, chapter content and 3D controls in agreement.",
  PHP: "In my Laravel résumé builder, PHP controllers handle updates to education, experience and project records.",
  "Next.js":
    "This portfolio uses server-rendered chapters and loads its interactive 3D scenes on the client.",
  "Tailwind CSS":
    "I use Tailwind alongside custom CSS when an interface needs both shared spacing and a very specific composition.",
  HTML: "The headings, navigation, disclosures and forms on this site remain HTML, even where the text takes on a particle effect.",
  CSS: "CSS shapes the arched chapter entrances and sets the line length and spacing of the text inside them.",
  "Node.js":
    "I use Node.js to run server-side JavaScript and TypeScript, including the API gateway in my independent commerce project.",
  "Express.js":
    "Express separates HTTP routing and middleware from the logic that handles a request.",
  Laravel:
    "My résumé builder uses Laravel controllers and models to keep résumé sections independently editable.",
  "Scikit-learn":
    "I used a chronological split in FloodWatch to compare models on observations later than their training records.",
  XGBoost:
    "FloodWatch compares boosted trees against logistic regression and a random forest using the same environmental predictors.",
  PyTorch:
    "VisionDrive uses PyTorch to run a monocular depth model on road imagery.",
  "Random Forest":
    "I compared a forest of decision trees with simpler models in FloodWatch. Sparse event labels limit what I can conclude from that comparison.",
  OpenCV:
    "OpenCV handles the video frames and drawing operations behind the VisionDrive overlays.",
  YOLO11n:
    "The detector identifies road users in individual frames. Its boxes are the starting point for tracking.",
  ByteTrack:
    "ByteTrack assigns track IDs so a vehicle can be followed across successive frames.",
  "Depth Anything V2":
    "I use single-image depth estimates in VisionDrive to study changes in distance. Those estimates carry uncertainty.",
  MCP: "I’m exploring how a common protocol lets assistants discover and call tools across different applications.",
  "AI agents":
    "I’m interested in how an assistant decides when a request needs clarification or review before a tool runs.",
  LangChain:
    "StudyPal uses LangChain to pass retrieved textbook passages and the student’s question to a language model.",
  Embeddings:
    "I use embeddings to compare a question with passages that express a similar idea in different words.",
  MongoDB:
    "I use the document model to think about which parts of a record are usually read and updated together.",
  PostgreSQL:
    "I use relational tables to describe how records belong together and constraints to keep those relationships consistent.",
  MySQL:
    "I’m interested in how indexes change the cost of finding rows as a MySQL table grows.",
  Redis:
    "I’m interested in the lifetime of cached values and how to avoid serving stale data after an update.",
  Postman:
    "Postman makes an API request visible on its own, down to the headers, status code and response body.",
  Linux:
    "Linux gives me a way to study how processes, files and permissions affect a running service.",
  Bash: "Bash makes a sequence of command-line steps repeatable and easy to inspect.",
};
