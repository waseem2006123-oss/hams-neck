import { job, buffers } from "./geo.js";
let line = Promise.resolve(); // one after the other: the fine part of a layer needs its light part
onmessage = ({ data: { id, m } }) => { line = line.then(async () => { try { const r = await job(m); postMessage({ id, r }, buffers(r)); } catch (e) { postMessage({ id, e: String((e && e.message) || e) }); } }); };
