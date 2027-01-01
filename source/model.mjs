// node model.mjs [one-file-output.html]  ->  builds the whole 3D model again from base/, step by step, then the app
import fs from "fs"; import os from "os"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), data = path.join(here, "../site/data/"), raw = fs.mkdtempSync(path.join(os.tmpdir(), "hams-neck-")), clean = () => fs.rmSync(raw, { recursive: true, force: true });
const run = (...a) => { console.log("\n== " + a[0]); const r = spawnSync(process.execPath, a, { cwd: here, stdio: "inherit" }); if (r.status !== 0) { clean(); console.error("\nstopped at " + a[0]); process.exit(1); } };
run("fix.mjs");
// smooth.mjs must read the model as it was before smoothing (one layer borrows from another), so it gets its own copy
for (const f of fs.readdirSync(data).filter((f) => f !== "parts")) fs.copyFileSync(path.join(data, f), path.join(raw, f));
run("smooth.mjs", raw); clean(); run("fibre.mjs"); run("order.mjs"); run("jaw.mjs"); run("build.mjs", ...process.argv.slice(2));
