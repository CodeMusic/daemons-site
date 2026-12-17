// status.daemons.codemusic.ca (T-885): checks every public DAEMONS site once a minute and serves what it found.
//   node status/server.mjs                     -> http://localhost:4787
//   STATUS_DISCOVER=off node status/server.mjs   (skip reading the Mac mini's vhosts)
// No dependencies; Node 18 or newer. sites.json is re-read on every round, so a pull is enough to change the list.
import { createServer } from "node:http";
import { readFileSync, promises as fs } from "node:fs";
import { execFile } from "node:child_process";
import { lookup } from "node:dns/promises";
import { connect } from "node:tls";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL(".", import.meta.url));
const PORT = Number(process.env.PORT || 4787);
const HOST = process.env.HOST || "0.0.0.0";
const DISCOVER = process.env.STATUS_DISCOVER !== "off";
const STATE = join(DIR, "state", "history.json");
const MINUTE = 60_000, DAY = 24 * 60 * MINUTE;
const DOMAIN = /(^|\.)daemons\.codemusic\.ca$/;

const HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'",
};

let registry = { sites: [], repos: [] };
const now = { sites: {}, repos: {}, certs: {}, served: null, servedAt: null, checkedAt: null };
let history = {}; // host -> [[time, 1|0], ...] for the last day

try { history = JSON.parse(readFileSync(STATE, "utf8")); } catch { history = {}; }

function loadRegistry() {
  try { registry = JSON.parse(readFileSync(join(DIR, "sites.json"), "utf8")); }
  catch (e) { console.error("sites.json:", e.message); }
}

// What a site's answer means. A password prompt or a redirect is a working site; so is a code the row expects.
function classify(site, r) {
  if (r.nodns) return "nodns";
  if (r.error) return "down";
  if ((site.expect || []).includes(r.code)) return r.code >= 500 ? "reserved" : r.code === 401 || r.code === 403 ? "locked" : "up";
  if (r.code >= 200 && r.code < 300) return "up";
  if (r.code >= 300 && r.code < 400) return "redirect";
  if (r.code === 401 || r.code === 403) return "locked";
  return "down";
}

async function probe(site) {
  const r = { at: Date.now() };
  try { await lookup(site.host); }
  catch { r.nodns = true; return r; }
  const t0 = performance.now();
  try {
    const res = await fetch(`https://${site.host}${site.path || "/"}`, {
      method: "GET", redirect: "manual", signal: AbortSignal.timeout(10_000),
      headers: { "User-Agent": "daemons-status/1 (+https://status.daemons.codemusic.ca)" },
    });
    r.code = res.status;
    r.location = res.headers.get("location") || undefined;
    res.body?.cancel().catch(() => {});
  } catch (e) {
    r.error = e.name === "TimeoutError" ? "no answer in 10s" : (e.cause?.code || e.message || "failed");
  }
  r.ms = Math.round(performance.now() - t0);
  return r;
}

function certDays(host) {
  return new Promise((done) => {
    const s = connect({ host, port: 443, servername: host, timeout: 8000, rejectUnauthorized: false }, () => {
      const c = s.getPeerCertificate();
      s.end();
      done(c && c.valid_to ? { expires: new Date(c.valid_to).toISOString(), ok: s.authorized } : null);
    });
    s.on("error", () => done(null));
    s.on("timeout", () => { s.destroy(); done(null); });
  });
}

// Every name the Mac mini's Apache serves, read from its vhosts over ssh (the LAN only; read, never changed).
function discover() {
  return new Promise((done) => {
    execFile("ssh", ["-o", "BatchMode=yes", "-o", "ConnectTimeout=5", "mini",
      "grep -h -E '^[[:space:]]*Server(Name|Alias)' /etc/apache2/other/daemons-*.conf"],
    { timeout: 15_000 }, (err, out) => {
      if (err) return done(null);
      const names = new Set();
      for (const line of out.split("\n")) for (const w of line.trim().split(/\s+/).slice(1)) if (DOMAIN.test(w)) names.add(w.toLowerCase());
      done([...names].sort());
    });
  });
}

async function round() {
  loadRegistry();
  const live = registry.sites.filter((s) => s.kind === "site");
  const results = await Promise.all(live.map(async (s) => [s, await probe(s)]));
  const t = Date.now();
  for (const [s, r] of results) {
    r.state = classify(s, r);
    now.sites[s.host] = r;
    const h = (history[s.host] ||= []);
    h.push([t, r.state === "down" || r.state === "nodns" ? 0 : 1]);
    while (h.length && h[0][0] < t - DAY) h.shift();
  }
  now.checkedAt = t;
}

async function slowRound() {
  loadRegistry();
  await Promise.all(registry.sites.filter((s) => s.kind === "site").map(async (s) => { now.certs[s.host] = await certDays(s.host); }));
  await Promise.all((registry.repos || []).map(async (r) => {
    try {
      const res = await fetch(`https://github.com/${r.repo}`, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(10_000) });
      now.repos[r.repo] = { code: res.status, at: Date.now() };
    } catch (e) { now.repos[r.repo] = { error: e.message, at: Date.now() }; }
  }));
  if (DISCOVER) {
    const names = await discover();
    if (names) { now.served = names; now.servedAt = Date.now(); }
  }
  await fs.mkdir(join(DIR, "state"), { recursive: true });
  await fs.writeFile(STATE + ".tmp", JSON.stringify(history));
  await fs.rename(STATE + ".tmp", STATE);
}

function snapshot() {
  const known = new Set(registry.sites.map((s) => s.host));
  const served = now.served ? new Set(now.served) : null;
  const sites = registry.sites.map((s) => {
    const h = history[s.host] || [];
    const up = h.length ? h.reduce((a, x) => a + x[1], 0) / h.length : null;
    // 48 half-hour buckets, oldest first: 1 all good, 0 any failure, null no data
    const buckets = Array.from({ length: 48 }, () => null);
    const end = Date.now();
    for (const [t, ok] of h) {
      const i = 47 - Math.floor((end - t) / (30 * MINUTE));
      if (i >= 0 && i < 48) buckets[i] = buckets[i] === 0 ? 0 : ok;
    }
    return {
      host: s.host, name: s.name, what: s.what, kind: s.kind, path: s.path || "/", ticket: s.ticket,
      result: now.sites[s.host] || null, cert: now.certs[s.host] || null,
      uptime: up, buckets, served: served ? served.has(s.host) : null,
    };
  });
  const undescribed = served ? [...served].filter((n) => !known.has(n)) : [];
  const repos = (registry.repos || []).map((r) => ({ ...r, result: now.repos[r.repo] || null }));
  return { checkedAt: now.checkedAt, servedAt: now.servedAt, sites, undescribed, repos };
}

createServer(async (req, res) => {
  const url = (req.url || "/").split("?")[0];
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, HEADERS).end(); return; }
  if (url === "/healthz") { res.writeHead(200, { ...HEADERS, "Content-Type": "text/plain" }).end("ok\n"); return; }
  if (url === "/status.json") {
    const body = JSON.stringify(snapshot());
    res.writeHead(200, { ...HEADERS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    return res.end(req.method === "HEAD" ? undefined : body);
  }
  if (url === "/" || url === "/index.html") {
    try {
      const html = await fs.readFile(join(DIR, "public", "index.html"));
      res.writeHead(200, { ...HEADERS, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
      return res.end(req.method === "HEAD" ? undefined : html);
    } catch { res.writeHead(500, HEADERS).end(); return; }
  }
  res.writeHead(404, { ...HEADERS, "Content-Type": "text/plain" }).end("Not found\n");
}).listen(PORT, HOST, () => console.log(`daemons-status on http://${HOST}:${PORT}`));

loadRegistry();
round().then(slowRound).catch((e) => console.error(e));
setInterval(() => round().catch((e) => console.error(e)), MINUTE);
setInterval(() => slowRound().catch((e) => console.error(e)), 10 * MINUTE);
