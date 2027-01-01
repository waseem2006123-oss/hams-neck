// The numbers live in a small Redis store, reached over https (Upstash, added from the Vercel project page: it sets these two names by itself).
// One hash for every month, "hn:2026-12"; its fields start with the day: "28|a|phone|android|1|0" (see hit.mjs). Nothing in it belongs to one person.
export async function redis(cmds) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, key = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !key) throw Object.assign(new Error("no store"), { code: "store" });
  const r = await fetch(url.replace(/\/$/, "") + "/pipeline", { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" }, body: JSON.stringify(cmds), signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error("store " + r.status); const out = await r.json(), bad = out.find((x) => x.error); if (bad) throw new Error("store " + bad.error); return out.map((x) => x.result);
}
export const say = (status, body, headers = {}) => new Response(body === null ? null : JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });
export const ipOf = (q) => (q.headers.get("x-real-ip") || q.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "none";
