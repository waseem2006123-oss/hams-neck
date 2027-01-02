// The books of the chat, kept in the same small store as the counter: "hn:bk" says which books are in, "hn:bk:<id>:<n>" holds their passages in parts.
import { gzipSync, gunzipSync } from "node:zlib"; import { redis } from "./_store.mjs"; import { near } from "./_ai.mjs"; import { vocabulary } from "./_spell.mjs";
export const partKey = (id, n) => `hn:bk:${id}:${n}`;
export const shut = (passages, marks) => gzipSync(JSON.stringify({ p: passages, m: marks.map((m) => Buffer.from(m.buffer).toString("base64")) })).toString("base64");
const unshut = (s) => { const o = JSON.parse(gunzipSync(Buffer.from(s, "base64"))); return o.p.map(([b, page, text], i) => { const m = Buffer.from(o.m[i], "base64"); return { b, page, text, mark: new Int8Array(m.buffer, m.byteOffset, m.length), words: wordsOf(text) }; }); };
export const head = async () => { const [h] = await redis([["GET", "hn:bk"]]); return h ? JSON.parse(h) : null; };

let kept = null, looked = 0; // the books stay in memory while the function is awake
export async function library() {
  if (kept && Date.now() - looked < 60000) return kept;
  const h = await head(); looked = Date.now();
  if (!h) return (kept = null);
  if (kept && kept.id === h.id) return kept;
  const groups = []; for (let i = 0; i < h.parts; i += 8) groups.push(Array.from({ length: Math.min(8, h.parts - i) }, (_, k) => ["GET", partKey(h.id, i + k)]));
  const all = (await Promise.all(groups.map(redis))).flat(); if (all.some((x) => !x)) throw new Error("a part of the books is missing");
  const list = all.flatMap(unshut), df = new Map(); list.forEach((p) => new Set(p.words).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  return (kept = { ...h, list, df, stem, vocab: vocabulary(list), mean: list.reduce((s, p) => s + p.words.length, 0) / list.length });
}

const SHORT = { v1: "ophthalmic nerve", v2: "maxillary nerve", v3: "mandibular nerve", eca: "external carotid artery", ica: "internal carotid artery", cca: "common carotid artery", ijv: "internal jugular vein", ejv: "external jugular vein", scm: "sternocleidomastoid", tmj: "temporomandibular joint", ian: "inferior alveolar nerve", mma: "middle meningeal artery" };
const IDLE = new Set("the a an of and or to in on at is are was it its by for from with as what which where who how why does do did that this these those be can i me my you tell about give list name between into than then there their his her has have had".split(" "));
export const stem = (w) => { const one = w.length > 4 ? w.replace(/ies$/, "y").replace(/([^s])s$/, "$1") : w; return one.length > 5 ? one.replace(/(?:ion|ed|e)$/, "") : one; }; // insert, inserted and insertion are one word
export const wordsOf = (t) => (t.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).flatMap((w) => (SHORT[w] ? [w, ...SHORT[w].split(" ")] : [w])).filter((w) => w.length > 1 && !IDLE.has(w)).map(stem);

// The passages that are closest to the question: by meaning, and by the words they share. Both lists are joined, so a rare name is found even when the meaning is vague
export function closest(lib, marks, question, count = 6) {
  const ask = [...new Set(wordsOf(question))], N = lib.list.length, rare = (w) => (lib.df.has(w) ? 1 : 0.2) * Math.log(1 + (N - (lib.df.get(w) || 0) + 0.5) / ((lib.df.get(w) || 0) + 0.5)), all = ask.reduce((s, w) => s + rare(w), 0) || 1;
  const rows = lib.list.map((p) => {
    let s = 0, part = 0; for (const w of ask) { const n = p.words.reduce((c, x) => c + (x === w), 0); if (n) part += rare(w) / all; if (n) s += rare(w) * ((n * 2.2) / (n + 1.2 * (0.25 + (0.75 * p.words.length) / lib.mean))); }
    return { p, near: Math.max(0, ...marks.map((m) => near(m, p.mark))), share: s, part, sum: 0 };
  });
  for (const key of ["near", "share"]) rows.filter((r) => r[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, 60).forEach((r, i) => { r.sum += 1 / (20 + i); });
  const best = rows.filter((r) => r.sum).sort((a, b) => b.sum - a.sum).slice(0, count);
  return { best, near: Math.max(0, ...best.map((r) => r.near)), part: Math.max(0, ...best.map((r) => r.part)) }; // part: how much of the question stands in one passage, 0 to 1; words the books do not have (the Arabic ones around a Latin name) count little
}
