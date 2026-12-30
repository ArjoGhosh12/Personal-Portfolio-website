import { projects, skillGroups } from "../profile";

export const cases = {
  orion: {
    title: "AI Desktop Assistant",
    overview:
      "A Windows voice assistant that runs desktop commands, answers questions and reads replies aloud.",
    architecture:
      "The voice client sends a transcript to a local FastAPI service. The router can open applications and manage reminders directly. For questions about code, it retrieves relevant passages from Chroma. Edge TTS or Windows speech reads the reply aloud.",
    problem:
      "Routine tasks should work without sending every spoken command to a language model.",
    approach:
      "Windows speech recognition listens for “Hey Orion”. After activation, faster-whisper transcribes speech and FastAPI routes the request.",
    features: [
      "Runs recognised commands directly and uses Groq for requests that need reasoning. Sensitive actions can require approval.",
      "Shows activity in a floating PySide6 Dynamic Island and dashboard. A local Chroma index supplies context from registered projects.",
    ],
    scope:
      "The custom ONNX wake-word detector still needs validation. A next step is to compare false activations across different microphones.",
    extra: ["FastAPI", "PySide6"],
  },
  floodwatch: {
    title: "Flash Flood Prediction System",
    overview:
      "A research prototype that maps village-level flash flood hazards in Chamoli district. It is unsuitable for operational emergency warnings.",
    architecture:
      "The two branches operate at different spatial scales. The weather model estimates a daily district score. The terrain pipeline summarises slope, flow accumulation, distance to streams and topographic wetness for each village. The API combines these inputs for the map. Separate Docker images package the API and the React client.",
    problem:
      "A district rainfall estimate alone cannot explain why neighbouring villages face different levels of exposure.",
    approach:
      "The pipeline combines NASA GPM IMERG rainfall and ERA5-Land soil moisture with terrain features derived from a digital elevation model.",
    features: [
      "Compares logistic regression, random forest and XGBoost models using daily and rolling environmental features.",
      "Combines the district score with local terrain and drainage susceptibility. FastAPI serves village scores to a React map.",
    ],
    scope:
      "The pilot covers Chamoli. Testing against independent flood events and other catchments would help assess how well the method generalises.",
    extra: ["Logistic regression", "Docker"],
  },
  visiondrive: {
    title: "Advanced Driver Assistance System",
    overview:
      "An experimental video pipeline that highlights potential collisions and lane departures. It is not a certified automotive safety system.",
    architecture:
      "The detector, trained on KITTI data, locates road users. The tracker links detections across frames so the system can estimate changes in distance. The lane branch compares vehicle position with lane boundaries independently of the object tracks.",
    problem:
      "Object detection alone does not establish whether a vehicle is approaching or drifting out of its lane.",
    approach:
      "YOLO11n detects objects in each frame. ByteTrack maintains their identities while Depth Anything V2 estimates depth from a single camera.",
    features: [
      "Uses estimated distance and relative motion to assess time to collision and display risk warnings.",
      "Processes lane boundaries in parallel to estimate lateral offset and flag possible lane departures.",
    ],
    scope:
      "Monocular distance estimates depend on scene conditions. Further evaluation could compare them with measured distances across lighting conditions.",
    extra: ["Depth Anything V2"],
  },
  studypal: {
    title: "AI Educational Assistant",
    overview:
      "A study assistant that retrieves passages from Class XII physics, chemistry and biology textbooks to answer students’ questions.",
    architecture:
      "Indexing runs separately from question answering. The indexer targets 2,000 characters per passage with a 500-character overlap. At query time, the application retrieves passages from the selected chapter and sends them to the model with the question.",
    problem:
      "Students need explanations tied to the chapter they are studying.",
    approach:
      "The indexing script divides chapter PDFs into overlapping passages, generates sentence embeddings and stores them in ChromaDB.",
    features: [
      "Restricts retrieval to the selected chapter and uses maximal marginal relevance to reduce repetition.",
      "Passes retrieved passages through LangChain to a Groq-hosted language model and displays the answer in Streamlit.",
    ],
    scope:
      "Answers depend on textbook coverage and passage selection. A useful evaluation would check answers against teacher-reviewed questions.",
    extra: ["Python"],
  },
  "in-car-copilot": {
    title: "Context-aware driving simulator",
    overview:
      "A team project exploring how a simulated driving assistant can clarify ambiguous instructions. I worked on natural language understanding.",
    architecture:
      "The FastAPI service passes candidate interpretations to a decision policy. Once the request is clear, the planner can use A* to search a simulated road network. A policy check can defer or reject a proposed action before execution.",
    problem:
      "A request such as “I’d like tea” leaves the intended action and destination open to interpretation.",
    approach:
      "The Python service combines a rule-based parser with optional language model interpretation to extract candidate intents and entities in context.",
    features: [
      "Asks for clarification or confirmation before proceeding with uncertain requests.",
      "Checks proposed actions against a policy and shows simulated routes in React and Leaflet.",
    ],
    scope:
      "The application does not control a vehicle. Further work could examine when clarification helps and when it interrupts a simple request.",
    extra: ["FastAPI"],
  },
};

const examples = [0, 1, 0, 1, 2, 3, 3, null, 1, 4] as const;
export const matrix = [
  ["Programming languages", 0],
  ["Frontend engineering", 2],
  ["Backend engineering", 3],
  ["AI and machine learning", 4],
  ["Computer vision", 5],
  ["Generative AI and retrieval-augmented generation", 9, 10],
  ["Databases", 6],
  ["GPU and high-performance computing", 7],
  ["Development tools and infrastructure", 8],
  ["Computer science fundamentals", 11, 1],
].map(([name, ...groups], row) => ({
  example: examples[row] === null ? undefined : projects[examples[row]].name,
  name,
  tools: groups
    .flatMap((i) => skillGroups[Number(i)].tools)
    .join(", ")
    .replace("Scikit-learn", "scikit-learn"),
}));

export const contributions = [
  [
    "Built responsive interfaces for full-stack applications at the Kolkata office.",
    "Contributed to API development and completed backend development training.",
    "The company selected me for a six-month apprenticeship.",
  ],
  [
    "Used ReportLab to generate PDF receipts from invoice numbers, customer names and payment amounts.",
    "Captured mono audio at 44.1 kHz with PyAudio and saved the recordings as 16-bit WAV files using Python’s wave module.",
  ],
  [
    "Led the technical club’s web development work and built websites for college events.",
  ],
];

export const interestsCopy = [
  "I enjoy exploring how filmmakers use editing, silence and shifts in perspective to tell a story.",
  "I photograph street scenes and changing light, looking for details that make familiar places look different.",
  "When I travel, I like to explore neighbourhoods and observe everyday life.",
];
