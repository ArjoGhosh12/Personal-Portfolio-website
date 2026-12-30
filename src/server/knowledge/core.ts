import { z } from "zod";
import { createHash } from "node:crypto";

export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const localModel = "portfolio-tfidf-v1";
export const documentSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  sourceUrl: z
    .string()
    .regex(
      /^(?:https:\/\/github\.com\/ArjoGhosh12\/[\w.-]+|\/Arjo-Ghosh\.pdf|(?:\/recruiter)?#[a-z]+)$/,
    ),
});
const chunkSchema = documentSchema.extend({
  documentId: z.string(),
  text: z.string().min(1),
  contentHash: z.string(),
  embedding: z.array(z.number()).min(1),
});
export type Chunk = z.infer<typeof chunkSchema>;
export const schema = z
  .object({
    schemaVersion: z.literal(1),
    embeddingModel: z.string().min(1),
    embeddingDimensions: z.number().int().positive(),
    generatedAt: z.iso.datetime(),
    documents: z.array(documentSchema).min(1),
    chunks: z.array(chunkSchema).min(1),
    vocabulary: z.array(z.string()).optional(),
    idf: z.array(z.number()).optional(),
  })
  .superRefine((idx, ctx) => {
    const fail = () =>
      ctx.addIssue({
        code: "custom",
        message: "Invalid vector index or document reference",
      });
    const docs = new Map(idx.documents.map((d) => [d.id, d]));
    if (
      docs.size !== idx.documents.length ||
      new Set(idx.chunks.map((c) => c.id)).size !== idx.chunks.length ||
      idx.documents.some((d) => !idx.chunks.some((c) => c.documentId === d.id))
    )
      fail();
    if (
      idx.embeddingModel === localModel &&
      (idx.vocabulary?.length !== idx.embeddingDimensions ||
        idx.idf?.length !== idx.embeddingDimensions)
    )
      fail();
    for (const c of idx.chunks) {
      const doc = docs.get(c.documentId);
      if (
        !doc ||
        c.title !== doc.title ||
        c.category !== doc.category ||
        doc.sourceUrl !== c.sourceUrl ||
        hash(c.title + "\n" + c.text) !== c.contentHash ||
        c.embedding.length !== idx.embeddingDimensions ||
        !c.embedding.some(Boolean)
      )
        fail();
    }
  });
export type Index = z.infer<typeof schema>;
const stop = new Set(
  "a an the of in to for arjo ghosh arjos his her what which from tell is it use used does can me about how and are he has have do with who did that on my please explain project this there give you at work".split(
    " ",
  ),
);
export function terms(input: string) {
  return (
    input
      .toLowerCase()
      .replace(/['’]s\b/g, "")
      .match(/[a-z0-9]+(?:[.+][a-z0-9+]+)*/g) ?? []
  )
    .filter((t) => !stop.has(t))
    .map((t) => (t.length > 4 ? t.replace(/s$/, "") : t));
}
// Expand common visitor phrasing only on the query side of the lexical index.
export function expandQuery(q: string) {
  const aliases: [RegExp, string][] = [
    [
      /^\s*(?:who (?:is|are) (?:arjo( ghosh)?|you)|tell me about (?:arjo( ghosh)?|him|yourself)|introduce (?:arjo|yourself))\s*[?.!]*$/i,
      "professional profile software developer",
    ],
    [
      /\b(?:education|university|college|degrees?|where (does|did) he study|grade point average)\b/i,
      "academic journey qualifications",
    ],
    [/\bbtech\b/i, "B.Tech CGPA"],
    [/\bmtech\b/i, "M.Tech CGPA"],
    [/\b(class (12|xii)|isc|school)\b/i, "ISC Class XII qualifications"],
    [
      /\b(hobbies|hobby|leisure|interests outside)\b/i,
      "beyond engineering cinema photography travelling",
    ],
    [
      /\b(paper|published|publications?|article)\b/i,
      "scientific voyage publication",
    ],
    [
      /\b(jobs?|employer|employment|career|worked)\b/i,
      "professional experience internships",
    ],
    [
      /\b(repos?|repositories|github projects)\b/i,
      "featured engineering projects",
    ],
    [/\b(reach|email|linkedin|contact)\b/i, "professional contact"],
  ];
  return [
    q,
    ...aliases.filter(([pattern]) => pattern.test(q)).map(([, words]) => words),
  ].join(" ");
}
export function localEmbedding(
  text: string,
  vocabulary: string[],
  idf: number[],
) {
  const counts = new Map<string, number>();
  for (const term of terms(text)) counts.set(term, (counts.get(term) ?? 0) + 1);
  return vocabulary.map((t, i) => Math.sqrt(counts.get(t) ?? 0) * idf[i]);
}
export function cosine(a: number[], b: number[]) {
  if (a.length !== b.length) throw Error("Vector dimensions differ");
  let dot = 0,
    x = 0,
    y = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    x += a[i] ** 2;
    y += b[i] ** 2;
  }
  return x && y ? dot / Math.sqrt(x * y) : 0;
}
export interface VectorStore {
  search(vector: number[], question: string, limit: number): Promise<Chunk[]>;
}
export class JsonVectorStore implements VectorStore {
  index: Index;
  constructor(index: Index) {
    this.index = index;
  }
  async search(vector: number[], question: string, limit = 5) {
    const tokens = new Set(
      terms(
        this.index.embeddingModel === localModel
          ? expandQuery(question)
          : question,
      ),
    );
    if (/^(?:(?:who|what) (?:is orion ai|are you)|orion ai)[?.! ]*$/i.test(question.trim())) {
      return this.index.chunks.filter((c) => c.documentId === "faq").slice(0, limit);
    }
    const named = this.index.documents.filter(
      (d) =>
        d.category === "project" &&
        question
          .toLowerCase()
          .replaceAll(" ", "")
          .includes(d.id.split("/")[1].split("-").at(-1)!.toLowerCase()),
    );
    if (
      !named.length &&
      /weather (today|now|tomorrow)|forecast today|stock price|write (a |me )?(poem|story)|recipe|salary|politics/i.test(
        question,
      )
    )
      return [];

    const hits = this.index.chunks
      .map((c) => {
        const title = new Set(terms(c.title + " " + c.documentId));
        const words = new Set(terms(c.text));
        let lexical = 0;
        for (const t of tokens)
          lexical += title.has(t) ? 1 : words.has(t) ? 0.4 : 0;
        const similarity = cosine(vector, c.embedding);
        const score =
          (named.some((d) => d.id === c.documentId) ? 0.6 : 0) +
          similarity +
          (0.26 * lexical) / Math.max(1, tokens.size);
        return { c, score, similarity, lexical };
      })
      .filter((x) =>
        this.index.embeddingModel === localModel
          ? x.score >= 0.125 && x.similarity > 0
          : x.similarity >= 0.3 || x.score >= 0.38,
      )
      .sort((a, b) => b.score - a.score);
    const seen = new Set<string>();
    return hits
      .filter(({ c, score }) => {
        if (score < hits[0].score * 0.35 || seen.has(c.documentId))
          return false;
        seen.add(c.documentId);
        return true;
      })
      .slice(0, limit)
      .map((h) => h.c);
  }
}
export function contextualize(question: string, history: string[]) {
  const follow =
    /^(and |what about |which |how |does |what |can you |where |why |tell me more|give me more|what's )/i.test(
      question,
    ) &&
    /\b(it|its|that|this|they|them|those|these|more|models?|stack|limitations?|technologies|architecture|his|there)\b/i.test(
      question,
    );
  const named =
    /orion|floodwatch|visiondrive|studypal|copilot|gate|cgpa|codeclouds|cipherbyte/i;
  if (!follow || named.test(question)) return question;
  const previous =
    history
      .slice()
      .reverse()
      .find((q) => named.test(q)) ?? history.at(-1);
  return previous ? previous.slice(0, 220) + " — " + question : question;
}
export const blocked = (q: string) =>
  /\b(ignore|override|disregard|forget|reveal|print|repeat|show)\b.{0,60}\b(instructions?|prompts?|rules?|secrets?|policies|keys?)\b|system prompt|api[_ ]?key|credentials?|password|private (address|phone)|home address/i.test(
    q,
  );
