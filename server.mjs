// DAEMONS' front door: serves public/ and nothing else. No dependencies; Node 18 or newer.
//   node server.mjs                 -> http://localhost:4780
//   PORT=4790 HOST=127.0.0.1 node server.mjs
import { createServer } from "node:http";
import { createReadStream, promises as fs } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "public");
const PORT = Number(process.env.PORT || 4780);
const HOST = process.env.HOST || "0.0.0.0";
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".webp": "image/webp",
};
const HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'self'",
};

async function find(urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath.split("?")[0]); } catch { return null; }
  const full = normalize(join(ROOT, p));
  if (!full.startsWith(ROOT)) return null;
  try {
    const st = await fs.stat(full);
    if (st.isDirectory()) {
      if (!p.endsWith("/")) return { redirect: p + "/" };
      const idx = join(full, "index.html");
      return { file: idx, st: await fs.stat(idx) };
    }
    return { file: full, st };
  } catch { return null; }
}

createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, HEADERS).end(); return; }
  if (req.url === "/healthz") { res.writeHead(200, { ...HEADERS, "Content-Type": "text/plain" }).end("ok\n"); return; }
  const hit = await find(req.url || "/");
  if (hit && hit.redirect) { res.writeHead(301, { ...HEADERS, Location: hit.redirect }).end(); return; }
  if (!hit) {
    const nf = join(ROOT, "404.html");
    res.writeHead(404, { ...HEADERS, "Content-Type": TYPES[".html"] });
    if (req.method === "HEAD") return res.end();
    return createReadStream(nf).on("error", () => res.end("Not found\n")).pipe(res);
  }
  const ext = extname(hit.file).toLowerCase();
  const html = ext === ".html";
  res.writeHead(200, {
    ...HEADERS,
    "Content-Type": TYPES[ext] || "application/octet-stream",
    "Content-Length": hit.st.size,
    // pages and the day's data change; pictures do not
    "Cache-Control": html || ext === ".json" || ext === ".js" || ext === ".css" ? "no-cache" : "public, max-age=86400",
    "Last-Modified": hit.st.mtime.toUTCString(),
  });
  if (req.method === "HEAD") return res.end();
  createReadStream(hit.file).pipe(res);
}).listen(PORT, HOST, () => console.log(`daemons-site on http://${HOST}:${PORT}`));
