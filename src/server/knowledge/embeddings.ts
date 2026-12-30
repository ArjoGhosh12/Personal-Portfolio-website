import { expandQuery } from "./core.ts";
import OpenAI from "openai";
import { localEmbedding, localModel, type Index } from "./core.ts";

export async function embed(
  input: string[],
  model: string,
  signal?: AbortSignal,
) {
  if (!process.env.OPENAI_API_KEY) throw Error("Missing OPENAI_API_KEY");
  const client = new OpenAI({ maxRetries: 0, timeout: 12000 });
  const response = await client.embeddings.create(
    { model, input, encoding_format: "float" },
    { signal },
  );
  if (response.model !== model || response.data.length !== input.length)
    throw Error("Unexpected embedding response");
  return response.data
    .sort((a, b) => a.index - b.index)
    .map((x) => x.embedding);
}
export async function queryVector(
  index: Index,
  text: string,
  signal?: AbortSignal,
) {
  if (index.embeddingModel === localModel)
    return localEmbedding(expandQuery(text), index.vocabulary!, index.idf!);
  if (
    index.embeddingModel !==
    (process.env.EMBEDDING_MODEL || "text-embedding-3-small")
  )
    throw Error("Rebuild the index for this embedding model");
  const [vector] = await embed([text], index.embeddingModel, signal);
  if (vector.length !== index.embeddingDimensions)
    throw Error("Embedding dimension mismatch");
  return vector;
}
