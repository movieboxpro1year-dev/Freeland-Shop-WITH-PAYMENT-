/**
 * gateway.js — Local dev reverse proxy
 * Routes: /api/* → backend, /admin/* → backoffice, /* → storefront
 *
 * Usage: node gateway.js
 * Env vars:
 *   PORT         Gateway port (default 4000)
 *   BACKEND_URL  FastAPI backend (default http://localhost:8000)
 *   ADMIN_URL    Vite admin dev server (default http://localhost:5173)
 *   STORE_URL    Express storefront (default http://localhost:3000)
 */

import { createServer } from "http";
import { request as httpRequest } from "http";
import { URL } from "url";

const PORT = Number(process.env.PORT) || 4000;
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";
const ADMIN_URL = process.env.ADMIN_URL || "http://localhost:5173";
const STORE_URL = process.env.STORE_URL || "http://localhost:3000";

function proxy(req, res, targetBase, rewritePath) {
  const target = new URL(targetBase);
  const path = rewritePath !== undefined ? rewritePath : req.url;

  const options = {
    hostname: target.hostname,
    port: target.port || 80,
    path,
    method: req.method,
    headers: { ...req.headers, host: target.hostname },
  };

  const proxyReq = httpRequest(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on("error", (err) => {
    console.error(`[gateway] Proxy error → ${targetBase}${path}:`, err.message);
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Upstream unavailable", target: targetBase }));
    }
  });

  req.pipe(proxyReq);
}

const server = createServer((req, res) => {
  const url = req.url || "/";

  if (url.startsWith("/api/") || url === "/api") {
    // → FastAPI backend (keep path as-is)
    proxy(req, res, BACKEND_URL);
  } else if (url.startsWith("/admin") ) {
    // → Vite admin dev server
    proxy(req, res, ADMIN_URL);
  } else {
    // → Express storefront
    proxy(req, res, STORE_URL);
  }
});

server.listen(PORT, () => {
  console.log(`\n🚀 Freeland Shop Gateway → http://localhost:${PORT}`);
  console.log(`   /api/*    → ${BACKEND_URL}`);
  console.log(`   /admin/*  → ${ADMIN_URL}`);
  console.log(`   /*        → ${STORE_URL}\n`);
});
