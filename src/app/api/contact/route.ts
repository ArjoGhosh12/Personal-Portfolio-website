import { mkdir, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

const invalid = () =>
  Response.json(
    { error: "Check your name, email and message." },
    { status: 400 },
  );
let windowStart = 0,
  received = 0;

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return new Response(null, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return invalid();
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 16000) return invalid();
  const data = await request.json().catch(() => null);
  if (
    !data ||
    data.website ||
    ![data.name, data.email, data.message].every((v) => typeof v === "string")
  )
    return invalid();
  const name = data.name.trim(),
    email = data.email.trim(),
    message = data.message.trim();
  if (
    !name ||
    name.length > 80 ||
    email.length > 254 ||
    !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !message ||
    message.length > 2400
  )
    return invalid();
  const now = Date.now();
  if (now - windowStart > 60000) {
    windowStart = now;
    received = 0;
  }
  if (++received > 20)
    return Response.json(
      { error: "Please try again in a minute." },
      { status: 429 },
    );
  try {
    const inbox =
      process.env.PORTFOLIO_INBOX ||
      join(homedir(), ".arjo-portfolio", "messages");
    await mkdir(inbox, { recursive: true, mode: 0o700 });
    await writeFile(
      join(inbox, now + "-" + randomUUID() + ".json"),
      JSON.stringify(
        { received: new Date(now), name, email, message },
        null,
        2,
      ),
      { flag: "wx", mode: 0o600 },
    );
    return Response.json({ saved: true }, { status: 201 });
  } catch {
    return Response.json(
      { error: "The inbox is unavailable. Please use the email link below." },
      { status: 503 },
    );
  }
}
