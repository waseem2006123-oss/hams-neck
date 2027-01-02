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

// The books are in English, so an Arabic question is searched with the English of its words: "شو عصب الماسيتر" looks for "nerve supply masseter". Names in Arabic letters were already understood by _spell.mjs
const bare = (w) => w.replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي"), ARABIC = new Map();
for (const [en, ar] of Object.entries({
  "nerve supply": "عصب اعصاب تعصيب عصبي يعصب يعصبها", supply: "تغذيه يغذي تغذي يغذيها يغذيه", "blood supply artery": "ترويه", artery: "شريان شرايين", vein: "وريد اورده", muscle: "عضله عضلات", gland: "غده غدد", bone: "عظم عظمه عظام", foramen: "ثقب ثقبه ثقوب", origin: "منشا اصل ينشا تنشا يبدا منشاها", insertion: "مغرز اندغام ارتكاز يرتكز ترتكز مدغم ينغرز", action: "وظيفه حركه عمل تعمل يعمل وظيفتها", branches: "فروع فرع يتفرع تتفرع", "passes through": "يمر تمر يعبر", relations: "علاقات مجاورات", borders: "حدود", contents: "محتويات", drainage: "تصريف",
  tongue: "لسان", pharynx: "بلعوم", larynx: "حنجره", palate: "حنك", nose: "انف", eye: "عين", ear: "اذن", neck: "رقبه", skull: "جمجمه", tooth: "سن", teeth: "اسنان", gingiva: "لثه", lip: "شفه", face: "وجه", cheek: "خد", lymph: "لمف لمفاويه", triangle: "مثلث مثلثات", fossa: "حفره",
  facial: "وجهي", vagus: "مبهم", parotid: "نكفيه نكفي", thyroid: "درقيه درقي", carotid: "سباتي", jugular: "وداجي", masseter: "ماضغه", temporalis: "صدغيه", pterygoid: "جناحيه", buccinator: "مبوقه", hyoid: "لامي", mandible: "فك", submandibular: "تحتفكيه",
  superior: "علوي علويه", inferior: "سفلي سفليه", lateral: "جانبي جانبيه وحشي وحشيه", medial: "انسي انسيه", internal: "داخلي داخليه", external: "خارجي خارجيه", anterior: "امامي اماميه", posterior: "خلفي خلفيه", deep: "عميق عميقه", superficial: "سطحي سطحيه",
})) for (const w of ar.split(" ")) ARABIC.set(w, en);
export const english = (t) => { const ar = /[\u0600-\u06FF]/; if (!ar.test(t)) return t; return (t.match(/[\p{L}\p{N}]+/gu) || []).map((w) => { if (!ar.test(w)) return w; const b = bare(w); for (const x of [b, b.replace(/^(?:وال|بال|فال|لل|ال|و|ب|ل)/, ""), b.replace(/^و?ب(?=[يت])/, ""), b.replace(/^و?بت/, "ي"), b.replace(/(?:ها|ه)$/, "")]) if (ARABIC.has(x)) return ARABIC.get(x); return ""; }).filter(Boolean).join(" "); };
// It begins at the name that is asked about, so that a row of a table is never read from the row above it. score: how much of the question stands in it
export function excerpt(lib, text, question, names, most = 560) {
  const ask = new Set(wordsOf(question)), rows = text.split(/\n(?=[^\n.;:]{2,70}\. [A-Z][A-Z ()]{3,}:)/); if (ask.has("nerve") && (ask.has("supply") || ask.has("innervat") || names.length)) ask.add(stem("innervation")).add(stem("innervated")); if (ask.has("artery")) ask.add("blood");
  const name = new Set(names.flatMap(wordsOf)), worth = (w) => (name.has(w) ? 3 : 1) / Math.log(3 + (lib.df.get(w) || 0)), parts = text.replace(/\s+/g, " ").match(/[^.;]+[.;]*\s*/g) || [text], words = parts.map((t) => wordsOf(t)); let best = [0, 1], top = -1;
  // a row of a table, "Masseter. ORIGIN: ...; INSERTION: ...", stays whole, and the row that carries the name comes first
  if (rows.length > 1 || /^[^\n.;:]{2,70}\. [A-Z][A-Z ()]{3,}:/.test(text)) { let row = ""; for (const t of rows) { const head = wordsOf(t.split(". ")[0]), all = new Set(wordsOf(t)); let n = 0; for (const w of ask) if (all.has(w)) n += worth(w); n += (0.8 * head.filter((w) => ask.has(w)).length) / (head.length || 1); if (name.size) n += (2 * head.filter((w) => name.has(w)).length) / Math.max(name.size, head.length); if (n > top) { top = n; row = t; } } row = row.replace(/\s+/g, " ").trim(); return { text: row.length > 900 ? row.slice(0, 900).replace(/\s\S*$/, "") + "…" : row, score: top }; }
  for (let i = 0; i < parts.length; i++) { const seen = new Set(), head = words[i].slice(0, 4).filter((w) => name.has(w)).length; let n = name.size ? (head / name.size) * 0.6 : 0, size = 0; for (let j = i; j < parts.length; j++) { size += parts[j].length; if (j > i && size > most) break; for (const w of words[j]) if (ask.has(w) && !seen.has(w)) { seen.add(w); n += worth(w); } if (n - (j - i) * 0.01 > top) { top = n - (j - i) * 0.01; best = [i, j + 1]; } } }
  let t = parts.slice(...best).join("").trim();
  if (t.length > most + 60) { const low = t.toLowerCase(), at = Math.max(0, ...names.map((n) => low.indexOf(n))), from = Math.max(0, at - 160); t = (from ? "…" : "") + t.slice(from, from + 380).replace(from ? /^\S*\s/ : /^/, "").replace(/\s\S*$/, "") + "…"; }
  return { text: t, score: top };
}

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
