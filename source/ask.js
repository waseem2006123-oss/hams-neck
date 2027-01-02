// "Ask the books": questions answered only from the textbooks the owner put in (count/api/ask.mjs). Every point of an answer carries its book, its page and the words of the book behind it.
const SVGB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-5.500 16-3-6.500zM11.500 13.500L20 4"/></svg>';
const arabic = (t) => /[\u0600-\u06FF]/.test(t);
const SAY = {
  none: ["Your books do not answer this.", "هذا السؤال ما له جواب بالكتب."], close: ["Closest pages:", "أقرب صفحات:"],
  books: ["The books are not in yet.", "الكتب لسا ما انضافت."], key: ["The chat is not connected yet.", "الشات لسا مش مربوط."], quota: ["All questions for today are used. Try again tomorrow.", "خلصت أسئلة اليوم. جرّب بكرا."], day: ["You reached your questions for today. Try again tomorrow.", "خلصت أسئلتك لليوم. جرّب بكرا."],
  place: ["Your network used its questions for today. Try again tomorrow.", "خلصت أسئلة الشبكة اللي إنت عليها لليوم. جرّب بكرا."],
  bare: ["From the book itself:", "من الكتاب نفسه:"],
  as: ["Understood as:", "فهمت قصدك:"],
  name: ["Write the English name of the structure in your question, for example: masseter.", "اكتب اسم التركيب بالإنجليزي داخل السؤال، مثلاً: masseter."],
  slow: ["Too many questions at once. Wait a minute.", "أسئلة كثيرة ورا بعض. استنى دقيقة."], busy: ["It is crowded now. Try again in a moment.", "في ضغط هلأ. جرّب بعد شوي."], net: ["No internet. The chat needs a connection.", "ما في إنترنت، والشات بيحتاجه."], down: ["No answer came. Try again.", "ما وصل جواب. جرّب كمان مرة."],
};
// A random word, only so that one device does not use up the questions of everybody. It is made when the first question is asked and says nothing about who asks
let word = ""; const device = () => { try { word ||= localStorage.getItem("hn.ask") || ""; } catch { /* private window */ } if (!/^[a-z0-9]{12,24}$/.test(word)) { word = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => (x % 36).toString(36)).join(""); try { localStorage.setItem("hn.ask", word); } catch { /* it stays until the page is closed */ } } return word; };
export function asker({ $, el, names, go, title }) {
  const log = $("#asklog"), form = $("#askform"), box = $("#askq"), send = $("#asksend"); let before = "", waiting = false; send.innerHTML = SVGB;
  const line = (who, ...c) => { const d = el("div", { className: who }, ...c); log.append(d); return d; }, say = (k, ar) => SAY[k][ar ? 1 : 0];
  const show = (d) => { const b = log.parentElement; b.scrollTo({ top: d.offsetTop - b.offsetTop - 8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const grow = () => { box.style.height = "auto"; box.style.height = Math.min(120, box.scrollHeight + 3) + "px"; };
  function answer(d, a, ar) {
    d.dir = ar ? "rtl" : "ltr"; d.replaceChildren(); if (a.as?.length) d.append(el("p", { className: "about as" }, say("as", ar) + " ", el("bdi", { textContent: a.as.join(", "), dir: "ltr" })));
    if (!a.found) { d.append(el("p", { textContent: say("none", ar) })); if (a.pages?.length) d.append(el("p", { className: "about" }, say("close", ar), ...a.pages.map((p) => el("bdi", { textContent: `${p.book}, ${p.page}`, dir: "ltr" })))); return; }
    if (a.bare) d.append(el("p", { className: "about" }, say("bare", ar)));
    for (const p of a.points) {
      const q = el("q", { textContent: p.quote, hidden: !a.bare, dir: "auto" }), s = el("button", { type: "button", className: "src" }, el("bdi", { textContent: `${p.book}, ${p.page}`, dir: "ltr" })); s.setAttribute("aria-expanded", !!a.bare); s.onclick = () => { q.hidden = !q.hidden; s.setAttribute("aria-expanded", !q.hidden); };
      d.append(el("div", { className: "point" }, ...(p.text ? [el("p", { textContent: p.text, dir: "auto" }), s, q] : [q, s])));
    }
    const on = names(a.points.map((p) => p.text + " . " + p.quote).join(" . ")); if (on.length) d.append(el("div", { className: "onmodel", dir: "ltr" }, el("span", { textContent: "See it in 3D" }), ...on.map((k) => { const b = el("button", { type: "button", textContent: title(k) }); b.onclick = () => go(k); return b; })));
  }
  async function ask(t) {
    t = t.trim().slice(0, 400); if (waiting || t.length < 2) return; waiting = true; send.disabled = true; box.value = ""; grow(); $("#askstart").hidden = true; const ar = arabic(t), me = line("me", el("p", { textContent: t, dir: "auto" })), d = line("book", el("p", { className: "about", textContent: ar ? "بدوّر بالكتب…" : "Looking in the books…", dir: "auto" })); show(me);
    let why = null, a = null; try { const r = await fetch("api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: t, before, d: device() }) }); a = await r.json().catch(() => null); if (!r.ok || !a) why = SAY[a?.why] ? a.why : "down"; } catch { why = navigator.onLine === false ? "net" : "down"; }
    if (why) { d.dir = ar ? "rtl" : "ltr"; const again = el("button", { type: "button", className: "link", textContent: ar ? "جرّب كمان مرة" : "Try again" }); again.onclick = () => { me.remove(); d.remove(); ask(t); }; d.replaceChildren(el("p", { textContent: say(why, ar) }), ...(["down", "net", "busy", "slow"].includes(why) ? [again] : [])); } else { answer(d, a, ar); before = t + (a.as?.length ? ` (${a.as.join(", ")})` : ""); }
    waiting = false; send.disabled = false; show(me);
  }
  form.onsubmit = (e) => { e.preventDefault(); ask(box.value); }; box.oninput = grow; box.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(box.value); } };
  document.querySelectorAll("#askstart [data-ask]").forEach((b) => { b.onclick = () => ask(b.textContent); });
  return { ask };
}
