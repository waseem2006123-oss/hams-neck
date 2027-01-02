// "Tell us": a problem or an idea, with a picture of the screen if the student wants. It goes to the owner's page (/stats) through count/api/tell.mjs. What was written stays in the form until it has arrived.
const WHY = { net: "No internet. What you wrote stays here, send it again later.", slow: "Too many at once. Wait a minute and send again.", day: "Your network sent many messages today. Try again tomorrow.", full: "The inbox is full now. Try again in a few days.", big: "This picture is too big. Try another one.", shot: "This picture cannot be opened. Try a PNG or JPG.", down: "It was not sent. Try again." }, MOST = 320000;
const word = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => (x % 36).toString(36)).join("");
// The picture is made small here: a screen of a phone becomes about 150 KB, still sharp enough to read
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image(); try { img.src = url; await img.decode(); } finally { setTimeout(() => URL.revokeObjectURL(url), 0); } if (!img.naturalWidth) throw new Error("empty");
  for (const [side, q] of [[1600, 0.8], [1600, 0.6], [1200, 0.6], [900, 0.5]]) { const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); const u = c.toDataURL("image/jpeg", q); if (!u.startsWith("data:image/jpeg")) break; if (u.length < MOST) return u; }
  throw new Error("big");
}
export function teller({ $, toast, close, device }) {
  const form = $("#tellform"), box = $("#tellm"), say = $("#tellsay"), pic = $("#tellpic"), file = $("#tellfile"), send = $("#tellsend"), kinds = [...document.querySelectorAll("[data-tell]")]; let kind = "problem", shot = "", n = "", waiting = false;
  const pick = (k) => { kind = k; kinds.forEach((b) => b.setAttribute("aria-pressed", b.dataset.tell === k)); box.placeholder = k === "idea" ? "What would make the app better for you?" : "What happened, and where in the app?"; }, show = () => { pic.hidden = !shot; $("#telladd").hidden = !!shot; if (shot) $("#tellimg").src = shot; else $("#tellimg").removeAttribute("src"); }, fail = (k) => { say.textContent = WHY[k] || WHY.down; };
  kinds.forEach((b) => { b.onclick = () => { pick(b.dataset.tell); n = ""; }; }); pick(kind); box.oninput = () => { say.textContent = ""; n = ""; };
  file.onchange = async () => { const f = file.files[0]; file.value = ""; if (!f) return; say.textContent = ""; n = ""; try { shot = await shrink(f); } catch (e) { fail(e.message === "big" ? "big" : "shot"); } show(); };
  $("#tellno").onclick = () => { shot = ""; n = ""; show(); file.focus(); };
  form.onsubmit = async (e) => {
    e.preventDefault(); const m = box.value.trim(); if (waiting) return; if (m.length < 3) { say.textContent = "Write a few words first."; box.focus(); return; }
    waiting = true; send.disabled = true; send.textContent = "Sending"; say.textContent = ""; n ||= word(); let why = null; // the same word when it is sent again, so a note that did arrive is not kept twice
    try { const r = await fetch("api/tell", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ n, k: kind, m, shot: shot.split(",")[1] || "", d: device() }), signal: AbortSignal.timeout?.(45000) }); if (!r.ok) why = (await r.json().catch(() => ({}))).why || "down"; } catch { why = navigator.onLine === false ? "net" : "down"; }
    waiting = false; send.disabled = false; send.textContent = "Send"; if (why) return fail(why); box.value = ""; shot = n = ""; show(); close(); toast("Sent. Thank you");
  };
}
