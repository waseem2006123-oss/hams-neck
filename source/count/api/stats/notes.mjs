// What the students wrote (api/tell.mjs), for the owner only. GET: all notes, the newest first. GET ?shot=<n>: the picture of one. POST { n, done }: dealt with or not. DELETE ?n=: gone for good.
import { redis, say } from "../_store.mjs"; import { word, open, foreign } from "../_door.mjs"; import { typeOf, LIMIT } from "../tell.mjs";
const closed = (q) => { const p = word(); return !p ? say(503, { why: "password" }) : foreign(q) ? say(403, {}) : open(q, p) ? null : say(401, { why: "closed" }); }, why = (e) => say(503, { why: e.code || "down" }), good = (n) => /^[a-z0-9]{12,24}$/.test(n || ""), from = (q, k) => new URL(q.url, "http://x").searchParams.get(k);
export async function GET(q) {
  const no = closed(q); if (no) return no;
  try {
    const n = from(q, "shot"); if (n !== null) { if (!good(n)) return say(400, {}); const [b] = await redis([["GET", "hn:fb:" + n]]), type = b && typeOf(b); return type ? new Response(Buffer.from(b, "base64"), { headers: { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'" } }) : say(404, {}); }
    const [l, done] = await redis([["HGETALL", "hn:fb"], ["HGETALL", "hn:fbok"]]), ok = new Set((done || []).filter((_, i) => i % 2 === 0)), notes = []; for (let i = 0; i < (l || []).length; i += 2) notes.push({ n: l[i], done: ok.has(l[i]), ...JSON.parse(l[i + 1]) });
    return say(200, { notes: notes.sort((a, b) => (a.t < b.t ? 1 : -1)), most: LIMIT.notes });
  } catch (e) { return why(e); }
}
export async function POST(q) { const no = closed(q); if (no) return no; try { const b = await q.json().catch(() => ({})); if (!good(b.n) || typeof b.done !== "boolean") return say(400, {}); await redis([b.done ? ["HSET", "hn:fbok", b.n, "1"] : ["HDEL", "hn:fbok", b.n]]); return say(200, { ok: true }); } catch (e) { return why(e); } }
export async function DELETE(q) { const no = closed(q); if (no) return no; try { const n = from(q, "n"); if (!good(n)) return say(400, {}); await redis([["HDEL", "hn:fb", n], ["HDEL", "hn:fbok", n], ["DEL", "hn:fb:" + n]]); return say(200, { ok: true }); } catch (e) { return why(e); } }
