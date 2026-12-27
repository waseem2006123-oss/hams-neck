import zlib from "zlib";
// node build.mjs [one-file-output.html]  → site (index.html + data/parts), and optionally one self-contained file
import fs from "fs"; import crypto from "crypto"; import path from "path"; import { createRequire } from "module"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), site = path.join(here, "../site"), dd = path.join(site, "data"), pd = path.join(dd, "parts");
const esbuild = createRequire(import.meta.url)("esbuild");
await esbuild.build({ entryPoints: [path.join(here, "app.js")], bundle: true, minify: true, format: "iife", target: "es2021", outfile: path.join(site, "app.js"), alias: { three: path.join(here, "vendor/three.module.min.js") }, legalComments: "eof" });
// everything goes out in parts of about 128 KB, so a weak connection never has to start a big file again. Every address carries a mark of the content, so an update never mixes old and new files
const PART = 131072, LIST = {}, mark = (b) => crypto.createHash("md5").update(b).digest("hex").slice(0, 10), gz = (b) => zlib.gzipSync(b, { level: 9 });
fs.rmSync(pd, { recursive: true, force: true }); fs.mkdirSync(pd);
const split = (name, b) => { const n = Math.ceil(b.length / PART), m = mark(b); for (let i = 0; i < n; i++) fs.writeFileSync(path.join(pd, `${name}-${m}-${i}.bin`), b.subarray(Math.floor((b.length * i) / n), Math.floor((b.length * (i + 1)) / n))); LIST[name] = [m, b.length, n]; return b; };
const meta = split("meta", gz(fs.readFileSync(path.join(dd, "meta.json")))), js = fs.readFileSync(path.join(site, "app.js"), "utf8"); split("app", gz(Buffer.from(js)));
const bins = fs.readdirSync(dd).filter((f) => f.endsWith(".bin")).map((f) => [f.slice(0, -4), split(f.slice(0, -4), fs.readFileSync(path.join(dd, f)))]);
const boot = (await esbuild.build({ define: { __LIST: JSON.stringify(LIST) }, entryPoints: [path.join(here, "boot.js")], bundle: true, minify: true, format: "iife", target: "es2021", write: false })).outputFiles[0].text;
const page = fs.readFileSync(path.join(here, "page.html"), "utf8");
fs.writeFileSync(path.join(site, "index.html"), page.replace("<!--APP-->", () => `<script>${boot}</script>`).replace("<!--PWA-->", `<link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><link rel="manifest" href="manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Hams &amp; Neck">`));
for (const f of fs.readdirSync(path.join(here, "icons"))) fs.copyFileSync(path.join(here, "icons", f), path.join(site, f));
fs.copyFileSync(path.join(here, "sw.js"), path.join(site, "sw.js"));
fs.writeFileSync(path.join(site, "manifest.webmanifest"), JSON.stringify({ name: "Hams & Neck", short_name: "Hams & Neck", lang: "en", dir: "ltr", start_url: "./", scope: "./", display: "standalone", background_color: "#0A2F2C", theme_color: "#0A2F2C", icons: [192, 512].map((n) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "any" })) }));
if (process.argv[2]) {
  const data = [["meta", meta], ...bins].map(([k, b]) => `"${k}":"${b.toString("base64")}"`);
  fs.writeFileSync(process.argv[2], page.replace("<!--PWA-->", '<link rel="icon" href="data:,">').replace("<!--APP-->", () => `<script>window.ATLAS={${data.join(",")}}</script>\n<script>${boot}</script>\n<script>${js.replace(/<\/script/g, "<\\/script")}</script>`));
}
console.log("built", Math.round(js.length / 1024), "KB of code,", Math.round(boot.length / 102.4) / 10, "KB in the page,", Object.values(LIST).reduce((s, l) => s + l[2], 0), "parts, first screen", Math.round(["app", "meta", "bones", "teeth"].reduce((s, k) => s + LIST[k][1], 0) / 1024), "KB");
