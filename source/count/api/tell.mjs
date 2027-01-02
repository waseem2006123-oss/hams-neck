// POST /api/tell { n, k, m, shot, d } : a student tells about a problem or an idea, with a picture of the screen if they want. Only the owner reads it (/stats, api/stats/notes.mjs).
// n: random word made by the app, so that a note sent twice on a weak connection is kept once. k: problem or idea. m: the words. shot: the picture, already made small by the app. d: { k, s, w, a } kind of device, system, size of the screen, installed
// Kept: "hn:fb" has every note under its word, "hn:fb:<n>" the picture of one. No name and no address is kept with it.
import { createHash } from "node:crypto"; import { redis, say, ipOf } from "./_store.mjs"; import { foreign } from "./_door.mjs";
export const LIMIT = { words: 1500, shot: 450000, notes: 400, day: 40, minute: 8 };
const KIND = ["phone", "tablet", "computer"], SYS = ["android", "iphone", "windows", "mac", "linux", "other"];
// what the picture really is, by its first letters: only these three are taken, whatever it says about itself
export const typeOf = (b64) => (b64.startsWith("/9j/") ? "image/jpeg" : b64.startsWith("iVBORw0KGgo") ? "image/png" : b64.startsWith("UklGR") && Buffer.from(b64.slice(0, 16), "base64").toString("latin1", 8, 12) === "WEBP" ? "image/webp" : null);
const recent = new Map(); function busy(ip) { const m = Math.floor(Date.now() / 6e4); if (recent.at !== m) { recent.clear(); recent.at = m; } const n = (recent.get(ip) || 0) + 1; recent.set(ip, n); return n > LIMIT.minute; }
export async function POST(q) {
  try {
    if (foreign(q)) return say(403, {}); const ip = ipOf(q); if (busy(ip)) return say(429, { why: "slow" });
    const raw = await q.text(); if (raw.length > LIMIT.shot + 12000) return say(413, { why: "big" }); const b = JSON.parse(raw) || {}, m = typeof b.m === "string" ? b.m.trim() : "", shot = b.shot || "";
    if (!/^[a-z0-9]{12,24}$/.test(b.n || "") || !["problem", "idea"].includes(b.k) || m.length < 3 || m.length > LIMIT.words) return say(400, {}); if (shot && (typeof shot !== "string" || shot.length > LIMIT.shot || !/^[A-Za-z0-9+/]+={0,2}$/.test(shot) || !typeOf(shot))) return say(400, { why: "shot" });
    const mark = "hn:fbd:" + createHash("sha256").update(new Date().toISOString().slice(0, 10) + (process.env.STATS_PASSWORD || "") + ip).digest("hex").slice(0, 24), [today, , all, had] = await redis([["INCR", mark], ["EXPIRE", mark, 90000], ["HLEN", "hn:fb"], ["HEXISTS", "hn:fb", b.n]]);
    if (had) return say(200, { ok: true }); if (today > LIMIT.day) return say(429, { why: "day" }); if (all >= LIMIT.notes) return say(507, { why: "full" });
    const d = b.d && typeof b.d === "object" ? b.d : {}, note = { k: b.k, m, t: new Date().toISOString(), shot: shot ? 1 : 0, d: { k: KIND.includes(d.k) ? d.k : "", s: SYS.includes(d.s) ? d.s : "other", w: /^\d{2,5}x\d{2,5}$/.test(d.w || "") ? d.w : "", a: d.a ? 1 : 0 } };
    if (shot) await redis([["SET", "hn:fb:" + b.n, shot, "NX"]]); await redis([["HSETNX", "hn:fb", b.n, JSON.stringify(note)]]); return say(200, { ok: true });
  } catch (e) { return e instanceof SyntaxError ? say(400, {}) : say(503, { why: e.code || "down" }); }
}
