// Cloudflare Workers AI: 10,000 "neurons" every day without paying, and it does not learn from what is sent to it.
// Settings of the Vercel project: CF_ACCOUNT_ID and CF_API_TOKEN. CF_MODEL changes the model that writes the answers.
// GROQ_API_KEY is a reserve: when Cloudflare gives no answer (most of all when the free share of the day is used), Groq writes it. Each of its models has its own small share, so they are tried one after the other.
const RESERVE = [["openai/gpt-oss-120b", "low"], ["qwen/qwen3.8-27b", "none"], ["openai/gpt-oss-20b", "low"]];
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
export const reserve = () => !!process.env.GROQ_API_KEY;
async function groq(body) {
  for (const [model, reasoning_effort] of RESERVE) {
    try {
      const r = await fetch(`${process.env.GROQ_API || "https://api.groq.com/openai/v1"}/chat/completions`, { method: "POST", headers: { authorization: "Bearer " + process.env.GROQ_API_KEY, "content-type": "application/json" }, body: JSON.stringify({ ...body, model, reasoning_effort, max_completion_tokens: 1400 }), signal: AbortSignal.timeout(12000) });
      if (r.ok) return await r.json(); if (r.status === 401 || r.status === 403) return null;
    } catch { /* the next model */ }
  }
  return null;
}
export async function write(messages, schema, spare = false) { // spare: Cloudflare has already said no to this question
  const body = { messages, temperature: 0, max_completion_tokens: 900, response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema } } }; let r = null, no = fail("quota", "no answer from the reserve");
  if (!spare) try { r = await run(process.env.CF_MODEL || WRITER, { ...body, chat_template_kwargs: { enable_thinking: false } }, 25000); } catch (e) { no = e; }
  if (!r && reserve()) r = await groq(body); if (!r) throw no;
  const c = r.choices?.[0]?.message?.content ?? r.response ?? "";
  if (typeof c === "object") return c;
  const t = c.replace(/<think>[\s\S]*?<\/think>/g, ""), a = t.indexOf("{"), b = t.lastIndexOf("}");
  try { return JSON.parse(t.slice(a, b + 1)); } catch { return null; }
}
