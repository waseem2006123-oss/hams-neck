// runs by itself after "npm install": the two biggest files are kept packed in git
import fs from "fs"; import zlib from "zlib";
for (const f of ["inner", "inside"]) { const a = new URL("./base/" + f + ".bin", import.meta.url), z = new URL("./base/" + f + ".bin.gz", import.meta.url); if (!fs.existsSync(a) && fs.existsSync(z)) { fs.writeFileSync(a, zlib.gunzipSync(fs.readFileSync(z))); console.log("unpacked", f + ".bin"); } }
