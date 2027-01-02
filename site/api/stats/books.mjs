// The owner puts the books in (from /stats). The file made by books/pack.py arrives in small parts; each passage gets its meaning here, so no key is needed on the owner's computer.
// GET: what is in. POST { id, part, passages }: one part. POST { id, parts, books }: the last call, the new books take the place of the old ones. DELETE: take them out.
import { redis, say } from "../_store.mjs"; import { word, open, foreign } from "../_door.mjs"; import { meaning } from "../_ai.mjs"; import { head, partKey, shut } from "../_books.mjs";
const closed = (q) => { const p = word(); return !p ? say(503, { why: "password" }) : foreign(q) ? say(403, {}) : open(q, p) ? null : say(401, { why: "closed" }); };
const why = (e) => say(503, { why: e.code || "down" }), DAY = 86400, text = (x, n) => typeof x === "string" && x.length <= n;
const wipe = (h) => (h ? redis(Array.from({ length: h.parts }, (_, i) => ["DEL", partKey(h.id, i)])) : null);
export async function GET(q) { const no = closed(q); if (no) return no; try { const h = await head(); return say(200, { books: h && h.books, count: h ? h.count : 0, key: !!(process.env.CF_ACCOUNT_ID && process.env.CF_API_TOKEN) }); } catch (e) { return why(e); } }
export async function DELETE(q) { const no = closed(q); if (no) return no; try { const h = await head(); await redis([["DEL", "hn:bk"]]); await wipe(h); return say(200, { ok: true }); } catch (e) { return why(e); } }
export async function POST(q) {
  const no = closed(q); if (no) return no;
  try {
    const b = await q.json().catch(() => ({})); if (!/^[a-z0-9]{8,20}$/.test(b.id || "")) return say(400, {});
    if (Array.isArray(b.passages)) {
      const l = b.passages; if (!Number.isInteger(b.part) || b.part < 0 || b.part > 999 || !l.length || l.length > 32 || !l.every((x) => Array.isArray(x) && Number.isInteger(x[0]) && text(x[1], 40) && text(x[2], 2500))) return say(400, {});
      await redis([["SET", partKey(b.id, b.part), shut(l, await meaning(l.map((x) => x[2]))), "EX", DAY]]); return say(200, { ok: true }); // a part that is never finished goes away by itself
    }
    if (!Number.isInteger(b.parts) || b.parts < 1 || b.parts > 1000 || !Array.isArray(b.books) || !b.books.length || b.books.length > 40 || !b.books.every((x) => text(x.t, 160))) return say(400, {});
    const held = await redis(Array.from({ length: b.parts }, (_, i) => ["PERSIST", partKey(b.id, i)])); if (held.some((x) => x !== 1)) return say(409, { why: "part" });
    const old = await head(); await redis([["SET", "hn:bk", JSON.stringify({ id: b.id, parts: b.parts, count: +b.count || 0, books: b.books.map(({ t }) => ({ t })) })]]); if (old && old.id !== b.id) await wipe(old); return say(200, { ok: true });
  } catch (e) { return why(e); }
}
