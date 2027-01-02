// A stand-in for Cloudflare, for the tests only. Meaning = which words are in the text; the writer says what the test tells it to say.
import http from "http";
const AR = { عصب: "nerve", عضلة: "muscle" }, hash = (w) => { let h = 7; for (const c of w) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return (Math.imul(h, 2654435761) >>> 0) >>> 22; };
export const fake = { say: null, calls: 0, last: null, fail: null, groq: [], full: [], down: false };
export const start = (port) => new Promise((ok) => { const s = http.createServer(async (q, r) => {
  let t = ""; for await (const c of q) t += c; const b = JSON.parse(t), end = (code, o) => r.writeHead(code, { "content-type": "application/json" }).end(JSON.stringify(o));
  if (q.url.endsWith("/chat/completions")) { fake.groq.push(b.model); if (fake.down || fake.full.includes(b.model)) return end(429, {}); return end(200, { choices: [{ message: { content: JSON.stringify(fake.say) } }] }); }
  if (fake.fail) return end(fake.fail[0], { success: false, errors: [{ code: fake.fail[1], message: "x" }] });
  if (/bge-m3$/.test(q.url)) return end(200, { success: true, result: { data: b.text.map((x) => { const v = Array(1024).fill(0); (x.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).forEach((w) => { for (let i = 0; i < 24; i++) v[hash((AR[w] || w) + i * 7919)]++; }); return v; }) } });
  fake.calls++; fake.last = b; const c = typeof fake.say === "function" ? fake.say(b, fake.calls) : fake.say; end(200, { success: true, result: { choices: [{ message: { content: typeof c === "string" ? c : JSON.stringify(c) } }] } });
}).listen(port, "127.0.0.1", () => ok(s)); });
