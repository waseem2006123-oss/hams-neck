// The lock of the owner's page. The password is the setting STATS_PASSWORD of the Vercel project; a new password shuts all open pages.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
export const sha = (s) => createHash("sha256").update(s).digest(), word = () => { const p = process.env.STATS_PASSWORD || ""; return p.length >= 8 ? p : null; };
export const sign = (p, until) => createHmac("sha256", sha("hams-neck stats " + p)).update(String(until)).digest("base64url"), same = (a, b) => timingSafeEqual(sha(a), sha(b));
export function open(q, p) { const m = /(?:^|;\s*)hn_stats=(\d+)\.([\w-]+)/.exec(q.headers.get("cookie") || ""); return !!m && +m[1] > Date.now() / 1000 && same(m[2], sign(p, m[1])); }
// calls from the page itself only
export const foreign = (q) => { const from = q.headers.get("origin"); try { return !!from && new URL(from).host !== (q.headers.get("x-forwarded-host") || q.headers.get("host")); } catch { return true; } };
