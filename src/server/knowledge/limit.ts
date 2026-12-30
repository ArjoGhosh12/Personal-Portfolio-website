import { hash } from "./core.ts";
const windows = new Map<string, number>();
export function localLimit(key: string, now = Date.now()) {
  const minute = Math.floor(now / 60000);
  const id = minute + ":" + key;
  if (windows.size > 1000)
    for (const k of windows.keys())
      if (!k.startsWith(minute + ":")) windows.delete(k);
  const count = (windows.get(id) ?? 0) + 1;
  windows.set(id, count);
  return count <= 8;
}
export async function permit(request: Request) {
  const url = process.env.UPSTASH_REDIS_REST_URL,
    token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const hosted = !!process.env.VERCEL;
  const ip = hosted
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
    : "local";
  if (!ip) throw Error("Missing trusted address");
  const key = hash(ip);
  if (!url || !token) {
    if (hosted) throw Error("Rate limiter unavailable");
    return localLimit(key);
  }
  if (!url.startsWith("https://")) throw Error("Invalid limiter URL");
  const script =
    "local a=redis.call('INCR',KEYS[1]); if a==1 then redis.call('EXPIRE',KEYS[1],60) end; if a>8 then return 0 end; local b=redis.call('INCR',KEYS[2]); if b==1 then redis.call('EXPIRE',KEYS[2],86400) end; if b>400 then return 0 end; return 1";
  const r = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "EVAL",
      script,
      "2",
      "ask:{arjo}:ip:" + key,
      "ask:{arjo}:day",
    ]),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!r.ok) throw Error("Rate limiter unavailable");
  const { result } = await r.json();
  if (result !== 0 && result !== 1) throw Error("Invalid limiter result");
  return result === 1;
}
