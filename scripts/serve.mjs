/* Serves the built site (out/) on this computer only, as the real host will: the page of a folder, 404.html for what is not
   there, long caching for the files that carry their own fingerprint.  node scripts/serve.mjs [port] */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../out/", import.meta.url)), PORT = Number(process.argv[2] ?? 3000);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".ico": "image/x-icon", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const HEADERS = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8")).headers[0].headers.filter((h) => h.key !== "Strict-Transport-Security");
if (!(await stat(OUT).catch(() => null))) { console.error("Nothing built yet: run `npm run build` first."); process.exit(1); }

createServer(async (req, res) => {
  let path;
  try { path = normalize(decodeURIComponent(new URL(req.url, "http://localhost").pathname)); } catch { res.writeHead(400).end(); return; }
  let file = join(OUT, path), code = 200, info = await stat(file).catch(() => null);
  if (info?.isDirectory()) {
    if (!path.endsWith("/")) { res.writeHead(308, { Location: path + "/" + new URL(req.url, "http://localhost").search }).end(); return; }
    info = await stat((file = join(file, "index.html"))).catch(() => null);
  }
  if (!info) { code = 404; file = join(OUT, "404.html"); }
  for (const h of HEADERS) res.setHeader(h.key, h.value);
  res.writeHead(code, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": path.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "no-cache" });
  res.end(req.method === "HEAD" ? undefined : await readFile(file));
}).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}/`));
