import { z } from "zod";
type Generate = (
  question: string,
  history: string[],
  signal: AbortSignal,
) => Promise<unknown>;
const line = z
  .string()
  .trim()
  .min(1)
  .max(600)
  .transform((s) => s.normalize("NFC").replace(/\s+/g, " "));
const input = z.strictObject({
  question: line,
  history: z.array(line).max(4).default([]),
});
function failed(error: string, status: number) {
  return Response.json(
    { error },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(status === 429 ? { "Retry-After": "60" } : {}),
      },
    },
  );
}
async function read(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0,
    raw = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if ((bytes += value.length) > 12288) {
      await reader.cancel();
      return null;
    }
    raw += decoder.decode(value, { stream: true });
  }
  return JSON.parse(raw + decoder.decode());
}
export async function handle(
  request: Request,
  permit: (req: Request) => Promise<boolean>,
  answer: Generate,
) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const expected = process.env.VERCEL
    ? "https:"
    : new URL(request.url).protocol;
  if (origin && origin !== expected + "//" + host)
    return failed("Invalid origin.", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return failed("Submit JSON.", 415);
  const parsed = input.safeParse(await read(request).catch(() => null));
  if (!parsed.success)
    return failed("Enter a question of up to 600 characters.", 400);
  const deadline = AbortSignal.timeout(23000);
  try {
    if (!(await permit(request)))
      return failed("Request limit reached. Please try again later.", 429);
    const result = await answer(
      parsed.data.question,
      parsed.data.history,
      AbortSignal.any([deadline, request.signal]),
    );
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (
      deadline.aborted ||
      (error instanceof Error && /Timeout/.test(error.name))
    )
      return failed("The assistant timed out. Please try again.", 504);
    return failed(
      "Ask Arjo AI is temporarily unavailable. You can still browse the portfolio or download the résumé.",
      503,
    );
  }
}
