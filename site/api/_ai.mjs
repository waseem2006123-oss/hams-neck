// Cloudflare Workers AI: 10,000 "neurons" every day without paying, and it does not learn from what is sent to it.
// Settings of the Vercel project: CF_ACCOUNT_ID and CF_API_TOKEN. CF_MODEL changes the model that writes the answers.
const WRITER = "@cf/google/gemma-4-26b-a4b-it", READER = "@cf/baai/bge-m3";
const fail = (code, message) => Object.assign(new Error(message), { code });
async function run(model, body, wait) {
  const id = process.env.CF_ACCOUNT_ID, key = process.env.CF_API_TOKEN;
  if (!id || !key) throw fail("key", "no key");
  const r = await fetch(`${process.env.CF_API || "https://api.cloudflare.com/client/v4"}/accounts/${id}/ai/run/${model}`, { method: "POST", headers: { authorization: "Bearer " + key, "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(wait) });
  const j = await r.json().catch(() => ({}));
  if (r.ok && j.success !== false) return j.result ?? j;
  const no = j.errors?.[0]?.code;
  throw fail(no === 3036 || /daily free allocation/i.test(j.errors?.[0]?.message || "") ? "quota" : r.status === 401 || r.status === 403 ? "key" : r.status === 429 ? "busy" : "ai", `ai ${r.status} ${no || ""}`);
}
// The meaning of a text as 1024 numbers, each kept in one byte. The same meaning in Arabic and in English gives close numbers
export async function meaning(texts) {
  const r = await run(READER, { text: texts }, 25000);
  if (!Array.isArray(r.data) || r.data.length !== texts.length) throw fail("ai", "no numbers");
  return r.data.map((v) => { const size = Math.hypot(...v) || 1; return Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round((x / size) * 508)))); });
}
export const near = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s / (508 * 508); };
export async function write(messages, schema) {
  const r = await run(process.env.CF_MODEL || WRITER, { messages, temperature: 0, max_completion_tokens: 900, chat_template_kwargs: { enable_thinking: false }, response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema } } }, 40000);
  const c = r.choices?.[0]?.message?.content ?? r.response ?? "";
  if (typeof c === "object") return c;
  const t = c.replace(/<think>[\s\S]*?<\/think>/g, ""), a = t.indexOf("{"), b = t.lastIndexOf("}");
  try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
}
