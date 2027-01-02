// A student writes "maseter" and means masseter. The right spelling is taken from the words of the books themselves, so nothing is asked from the AI and a correction is always a word that the books have.
const tokens = (t) => t.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
export const vocabulary = (list) => { const v = new Map(); for (const p of list) for (const w of tokens(p.text)) if (w.length > 2 && !/\d/.test(w)) v.set(w, (v.get(w) || 0) + 1); return v; };
// The everyday words of a question are never "corrected" to a name, even when the books do not have them
const PLAIN = new Set("about above action affect affects answer arise arises attach attached attachment because before below between blood branch branches called cause causes clinical close compare come comes contain contains could course danger define describe detail details difference different does drain drains each enter enters example exit explain find from function functions give gives happen happened happens have help import importance important inject injure injured injury innervate innervated innervates innervation insert insertion inserts know later lead leads list located location many mean meaning means mention more most move moves muscle muscles name names near need nerve nerves number origin originate originates pain paralysis pass passes patient please price quiz related relation relations role same send should show side some structure structures summary supplied supplies supply talk teach tell than thank thanks that their them then there these they thing think this through tomorrow today towards type types under used using want what when where which while will with work works world would write your".split(" "));
// Letters that are heard alike are written alike: pterigoid and pterygoid, stylofaryngeus and stylopharyngeus
const sound = (w) => w.replace(/ph/g, "f").replace(/[ao]e/g, "e").replace(/y/g, "i").replace(/th/g, "t").replace(/rh/g, "r").replace(/ch|ck|[cq]/g, "k").replace(/x/g, "ks").replace(/z/g, "s").replace(/j/g, "g").replace(/(.)\1+/g, "$1");
// Does a question name what it is about? "nerve of the masseter" does; "and its origin?" or "the lateral one?" needs the question before it
const SIDE = new Set("lateral medial anterior posterior superior inferior internal external deep superficial left right upper lower middle other second third one ones part head belly".split(" ")), POINTS = new Set("it its it's they them their this that these those he his same also else".split(" "));
const GENERAL = new Set("artery arteries vein veins gland glands foramen foramina bones blood passes drainage contents borders triangle fossa".split(" "));
export const about = (lib, text) => [...new Set(tokens(text).filter((w) => w.length > 4 && !GENERAL.has(w) && !PLAIN.has(w) && !SIDE.has(w) && lib.vocab.has(w)))];
export const alone = (lib, text) => { const l = tokens(text); return !["and", "but", "or"].includes(l[0]) && !/^(?:what|how) about\b/i.test(text.trim()) && !l.some((w) => POINTS.has(w)) && l.some((w) => w.length > 4 && !PLAIN.has(w) && !SIDE.has(w) && lib.vocab.has(w)); };
// How many letters are wrong: one missing, one too many, one in place of another, or two that changed places
function apart(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return 99; let old = [], row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; let low = i; for (let j = 1; j <= b.length; j++) { let n = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, old[j - 2] + 1); next[j] = n; if (n < low) low = n; } if (low > most) return 99; old = row; row = next; }
  return row[b.length];
}
const room = (n) => (n < 4 ? 0 : n < 6 ? 1 : n < 9 ? 2 : 3);
const letters = (w) => { let m = 0; for (const c of w) m |= 1 << (c.charCodeAt(0) % 31); return m; }, count = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
// The words of the books that look most like w, the closest first
export function alike(lib, w, most = room(w.length)) {
  const s = sound(w), out = []; if (!most) return out; lib.sounds ||= new Map([...lib.vocab.keys()].map((v) => [v, [sound(v), letters(v), letters(sound(v))]])); const wl = letters(w), sl = letters(s);
  for (const [v, n] of lib.vocab) { if (v.length < 4) continue; const [vs, vl, vsl] = lib.sounds.get(v), d = Math.min(count(wl & ~vl) > most ? 99 : apart(w, v, most), count(sl & ~vsl) > most ? 99 : apart(s, vs, most) + 0.4), first = v[0] === w[0] || vs[0] === s[0]; if (d <= most + 0.4 && (first || (w.length > 6 && d <= 1))) out.push([v, d + (first ? 0 : 0.7), n]); } // a wrong first letter is rare
  return out.sort((a, b) => a[1] - b[1] || b[2] - a[2]);
}
// A name in Arabic letters is matched by its consonants: الماسيتر and masseter are both m-s-t-r. Only long words are tried, because real Arabic words mostly stand on three letters
const LETTER = { ب: "b", پ: "b", ت: "t", ط: "t", ث: "t", ج: "g", چ: "g", گ: "g", غ: "g", ح: "h", ه: "h", خ: "k", ق: "k", ك: "k", د: "d", ض: "d", ذ: "t", ظ: "t", ر: "r", ز: "s", س: "s", ص: "s", ش: "s", ف: "f", ڤ: "f", ل: "l", م: "m", ن: "n", ا: "a", أ: "a", إ: "a", آ: "a", ى: "a", ة: "a", و: "o", ؤ: "o", ي: "i", ئ: "i" };
const heard = (w) => w.replace(/^pt/, "t").replace(/^ps/, "s").replace(/ph/g, "f").replace(/sh|sch/g, "s").replace(/th/g, "t").replace(/ch/g, "k").replace(/rh/g, "r").replace(/[ao]e/g, "e").replace(/c(?=[eiy])/g, "s").replace(/[cq]/g, "k").replace(/x/g, "ks").replace(/z/g, "s").replace(/j/g, "g").replace(/p/g, "b").replace(/v/g, "f").replace(/[uw]/g, "o").replace(/[ey]/g, "i").replace(/(.)\1+/g, "$1"), bones = (w) => w.replace(/[aio]/g, "").replace(/(.)\1+/g, "$1");
const REAL = new Set("التركيب تركيب تشريح التشريح يستقبل مستقبل المنطقة منطقة المسؤول مسؤول المسؤولة مسؤولة المرتبط مرتبط مرتبطة الموجود موجود موجودة الداخلية الخارجية الأمامي الامامي الخلفي السفلي العلوي الجانبي المتوسط الوسطى يتفرع تتفرع يعصب بتعصب بيعصب المستخدم استخدام التفريق الفرق الاختلاف اختلاف المقارنة مقارنة الكتاب الامتحان امتحان الدكتور دكتور المحاضرة محاضرة العضلات عضلات الاعصاب الشرايين شرايين الأوردة الاوردة بالتفصيل تفاصيل ممكن اشرحلي احكيلي وضحلي اعطيني عددلي اذكرلي لمفاوية اللمفاوية الليمفاوية".split(" "));
const KNOWN = { فيجس: "vagus", فاجوس: "vagus", فيقس: "vagus", هايويد: "hyoid", هيويد: "hyoid", اوفالي: "ovale", أوفالي: "ovale", اوفال: "ovale" }; // too short for their consonants
export function spoken(lib, w) {
  const short = KNOWN[w] || KNOWN[w.replace(/^ال/, "")]; if (short && lib.vocab.has(short)) return short;
  if (REAL.has(w) || lib.vocab.has(w)) return null; lib.heard ||= [...lib.vocab.keys()].filter((v) => v.length > 4 && /^[a-z]+$/.test(v) && !PLAIN.has(v)).map((v) => { const h = heard(v); return [v, h, bones(h)]; }); let best = null;
  for (const t of new Set([w, w.replace(/^(?:وال|بال|فال|كال|لل|ال)/, "")])) { const l = [...t].map((c) => LETTER[c] ?? "").join("").replace(/^bt/, "t").replace(/(.)\1+/g, "$1"), b = bones(l); if (b.length < 3 || (b.length === 3 && (t.length < 6 || /^(?:لل|ال)/.test(t)))) continue; const most = b.length > 5 ? 1 : 0;
    for (const [v, h, vb] of lib.heard) { const d = apart(b, vb, most); if (d > most) continue; const far = apart(l, h, 6), all = d * 2 + far; if (far / h.length > 0.5) continue; if (!best || all < best[1] || (all === best[1] && lib.vocab.get(v) > lib.vocab.get(best[0]))) best = [v, all]; } }
  return best?.[0] ?? null;
}
// text: the question with the wrong words put right. names: the words that were put in. odd: the words nobody knows
export function mend(lib, question) {
  const known = (w) => w.length < 4 || /\d/.test(w) || PLAIN.has(w) || lib.vocab.has(w) || lib.df.has(lib.stem(w)), list = tokens(question), names = [], odd = [], out = [];
  for (let i = 0; i < list.length; i++) {
    const w = list[i], two = list[i + 1] && w + list[i + 1]; if (two && two.length > 6 && lib.vocab.has(two) && !(lib.vocab.has(w) && lib.vocab.has(list[i + 1]))) { out.push(two); names.push(two); i++; continue; } // "infra orbital"
    if (/^[\u0600-\u06FF]{5,}$/.test(w)) { const en = spoken(lib, w); out.push(w); if (en) { out.push(en); names.push(en); } continue; }
    if (known(w)) { out.push(w); continue; }
    // a misprint of the book gives way to the word it stands for
    const near = alike(lib, w), first = near[0], best = first && (near.find((x) => x[2] > first[2] * 3 && apart(x[0], first[0], 1) <= 1) || first); let cut = null; if (!best || best[1] > 1) for (let k = 4; k <= w.length - 4 && !cut; k++) if (lib.vocab.has(w.slice(0, k)) && lib.vocab.has(w.slice(k))) cut = [w.slice(0, k), w.slice(k)]; // "trigeminalnerve"
    if (cut) { out.push(...cut); names.push(cut.join(" ")); continue; }
    if (!best) { out.push(w); odd.push(w); continue; }
    if (apart(w, [...PLAIN].find((p) => apart(w, p, 1) <= 1) || "", 1) < best[1]) { out.push(w); continue; } // "suply" is supply
    const put = [best[0]], other = near.find((x) => x !== best && x[1] - best[1] < 0.5 && lib.stem(x[0]) !== lib.stem(best[0])); if (other) put.push(other[0]); // two names are equally close: both are looked for
    out.push(...put); names.push(...put.filter((x) => x === best[0] || apart(x, best[0], 1) > 1));
  }
  return { text: names.length ? out.join(" ") : question, names: [...new Set(names)].filter((n) => !PLAIN.has(n)), odd };
}
