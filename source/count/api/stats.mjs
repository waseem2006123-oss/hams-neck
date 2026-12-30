// The numbers for the owner's page (/stats). POST { password } opens it and leaves a signed cookie; GET ?from=2026-12-01 gives the counts of every day since then.
// The password is the setting STATS_PASSWORD of the Vercel project; a new password shuts all open pages.
import { createHash, createHmac, timingSafeEqual } from "node:crypto"; import { redis, say, ipOf } from "./_store.mjs";
const START = "2026-12", KEEP = 60 * 86400, sha = (s) => createHash("sha256").update(s).digest(), word = () => { const p = process.env.STATS_PASSWORD || ""; return p.length >= 8 ? p : null; };
const sign = (p, until) => createHmac("sha256", sha("hams-neck stats " + p)).update(String(until)).digest("base64url"), same = (a, b) => timingSafeEqual(sha(a), sha(b));
const cookie = (v, age, q) => `hn_stats=${v}; Path=/api/stats; Max-Age=${age}; HttpOnly; SameSite=Strict${/^(localhost|127\.0\.0\.1)(:|$)/.test(q.headers.get("host") || "") ? "" : "; Secure"}`;
function open(q, p) { const m = /(?:^|;\s*)hn_stats=(\d+)\.([\w-]+)/.exec(q.headers.get("cookie") || ""); return !!m && +m[1] > Date.now() / 1000 && same(m[2], sign(p, m[1])); }

export async function POST(q) {
  const p = word(); if (!p) return say(503, { why: "password" });
  try {
    const k = "hn:try:" + createHmac("sha256", sha(p)).update(ipOf(q)).digest("hex").slice(0, 20), [n] = await redis([["INCR", k], ["EXPIRE", k, 600]]); if (n > 10) return say(429, { why: "wait" });
    const b = await q.json().catch(() => ({})); if (typeof b.password !== "string" || !same(b.password, p)) return say(401, { why: "wrong" });
    await redis([["DEL", k]]); const until = Math.floor(Date.now() / 1000) + KEEP; return say(200, { ok: true }, { "set-cookie": cookie(until + "." + sign(p, until), KEEP, q) });
  } catch (e) { return say(503, { why: e.code === "store" ? "store" : "down" }); }
}
export const DELETE = (q) => say(200, { ok: true }, { "set-cookie": cookie("", 0, q) });
export async function GET(q) {
  const p = word(); if (!p) return say(503, { why: "password" }); if (!open(q, p)) return say(401, { why: "closed" });
  try {
    const f = new URL(q.url, "http://x").searchParams.get("from") || "", from = /^\d{4}-\d\d-\d\d$/.test(f) ? f : START + "-01", now = new Date(Date.now() + 864e5), months = [];
    for (let [y, m] = (from.slice(0, 7) < START ? START : from.slice(0, 7)).split("-").map(Number); months.length < 60 && (y < now.getUTCFullYear() || (y === now.getUTCFullYear() && m <= now.getUTCMonth() + 1)); m === 12 ? (y++, (m = 1)) : m++) months.push(`${y}-${String(m).padStart(2, "0")}`);
    const got = months.length ? await redis(months.map((m) => ["HGETALL", "hn:" + m])) : [], days = {};
    got.forEach((h, i) => { for (let j = 0; j < (h || []).length; j += 2) { const [d] = h[j].split("|", 1), day = months[i] + "-" + d; if (day >= from) (days[day] ??= {})[h[j].slice(d.length + 1)] = +h[j + 1]; } });
    return say(200, { days, demo: !!process.env.HN_DEMO });
  } catch (e) { return say(503, { why: e.code === "store" ? "store" : "down" }); }
}
