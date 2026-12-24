// Packs the page's files into convex/lib/files.ts, so Convex can serve them. Run after any change in web/.
import { readFileSync, writeFileSync } from "node:fs";
const files = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/example.js": ["example.js", "text/javascript; charset=utf-8"],
};
const out = Object.fromEntries(Object.entries(files).map(([path, [name, type]]) => [path, { type, body: readFileSync(new URL(`../web/${name}`, import.meta.url), "utf8") }]));
writeFileSync(new URL("../convex/lib/files.ts", import.meta.url), `// Made by scripts/build.mjs from web/. Don't edit here.\nexport const FILES: Record<string, { type: string; body: string }> = ${JSON.stringify(out, null, 2)};\n`);
