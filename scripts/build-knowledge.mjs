import { readdir, readFile, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import {
  schema,
  hash,
  terms,
  localModel,
  localEmbedding,
} from "../src/server/knowledge/core.ts";
import { embed } from "../src/server/knowledge/embeddings.ts";

const target = "src/server/knowledge/vector-index.json";
const validate = process.argv.includes("--validate");
const provider = process.argv.includes("--local")
  ? "local"
  : process.env.EMBEDDING_PROVIDER || "openai";
const model =
  provider === "local"
    ? localModel
    : process.env.EMBEDDING_MODEL || "text-embedding-3-small";
function split(text) {
  const pieces = text
    .split(/\n\n+/)
    .flatMap((p) =>
      p.length <= 2000 ? [p] : p.match(/.{1,1900}(?:\s|$)|.{1,1900}/gu),
    );
  const out = [];
  let current = "";
  for (const p of pieces) {
    if (current && current.length + p.length > 2100) {
      out.push(current);
      const tail = current.split("\n\n").at(-1);
      current = tail.length < 230 && tail.length + p.length < 2100 ? tail : "";
    }
    current = [current, p.trim()].filter(Boolean).join("\n\n");
  }
  if (current) out.push(current);
  return out;
}
async function main() {
  if (!["openai", "local"].includes(provider))
    throw Error("Unknown embedding provider");
  const files = (await readdir("knowledge-base", { recursive: true }))
    .filter((f) => f.endsWith(".md"))
    .sort();
  const documents = [],
    chunks = [];
  for (const file of files) {
    const s = (await readFile(join("knowledge-base", file), "utf8"))
      .normalize("NFC")
      .replace(/\r/g, "")
      .replace(/[ \t]+/g, " ")
      .trim();
    const [, title, sourceUrl, body] =
      s.match(/^# (.+)\n\nSource: (\S+)\n\n([\s\S]+)$/) ?? [];
    if (!body) throw Error("Invalid document " + file);
    const id = file.replaceAll("\\", "/").slice(0, -3);
    const doc = {
      id,
      title,
      category: id.includes("/") ? "project" : id,
      sourceUrl,
    };
    documents.push(doc);
    for (const [i, text] of split(body).entries())
      chunks.push({
        ...doc,
        documentId: id,
        id: id + "-" + i,
        text,
        contentHash: hash(title + "\n" + text),
      });
  }
  let prior;
  try {
    prior = schema.parse(JSON.parse(await readFile(target, "utf8")));
  } catch {
    if (validate) throw Error("Missing or invalid vector index");
  }
  const unchanged =
    prior &&
    JSON.stringify(prior.documents) === JSON.stringify(documents) &&
    chunks.length === prior.chunks.length &&
    chunks.every(
      (c, i) =>
        c.contentHash === prior.chunks[i].contentHash &&
        c.id === prior.chunks[i].id,
    );
  if (validate && !unchanged)
    throw Error("Knowledge has changed. Rebuild the index.");
  if (validate || (unchanged && prior.embeddingModel === model)) {
    console.log(
      "Validated",
      documents.length,
      "documents,",
      chunks.length,
      "chunks,",
      prior.embeddingModel,
      prior.embeddingDimensions,
      "dimensions",
    );
    return;
  }
  let vocabulary, idf;
  const texts = chunks.map((c) => c.title + "\n" + c.text);
  if (model === localModel) {
    const words = texts.map((t) => new Set(terms(t)));
    vocabulary = [...new Set(words.flatMap((x) => [...x]))].sort();
    idf = vocabulary.map(
      (t) =>
        1 +
        Math.log(
          (words.length + 1) / (1 + words.filter((x) => x.has(t)).length),
        ),
    );
    chunks.forEach(
      (c, i) => (c.embedding = localEmbedding(texts[i], vocabulary, idf)),
    );
  } else {
    const cache = new Map(
      prior?.embeddingModel === model
        ? prior.chunks.map((c) => [c.contentHash, c.embedding])
        : [],
    );
    const missing = chunks.filter((c) => !cache.has(c.contentHash));
    for (let i = 0; i < missing.length; i += 32) {
      const batch = missing.slice(i, i + 32);
      const vectors = await embed(
        batch.map((c) => c.title + "\n" + c.text),
        model,
      );
      batch.forEach((c, j) => cache.set(c.contentHash, vectors[j]));
    }
    for (const c of chunks) c.embedding = cache.get(c.contentHash);
  }
  const idx = schema.parse({
    schemaVersion: 1,
    embeddingModel: model,
    embeddingDimensions: chunks[0]?.embedding.length,
    generatedAt: new Date().toISOString(),
    documents,
    chunks,
    vocabulary,
    idf,
  });
  await writeFile(target + ".tmp", JSON.stringify(idx) + "\n");
  await rename(target + ".tmp", target);
  console.log(
    "Indexed",
    documents.length,
    "documents,",
    chunks.length,
    "chunks,",
    model,
    idx.embeddingDimensions,
    "dimensions",
  );
}
main().catch((e) => {
  console.error(
    "Index build failed. Previous index preserved.",
    e.status || "",
    e.code || e.message.slice(0, 150),
  );
  process.exitCode = 1;
});
