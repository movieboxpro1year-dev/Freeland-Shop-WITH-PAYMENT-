import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { request as httpRequest } from "http";
import { request as httpsRequest } from "https";
import { URL } from "url";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;
const FARM_API_URL = process.env.FARM_API_URL || "http://localhost:8000";

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Transparent proxy for /api/*
app.use("/api", (req, res) => {
  const target = new URL(FARM_API_URL);
  const isHttps = target.protocol === "https:";
  const requestFn = isHttps ? httpsRequest : httpRequest;

  const options = {
    hostname: target.hostname,
    port: target.port || (isHttps ? 443 : 80),
    path: "/api" + req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: target.hostname,
    },
  };

  const proxyReq = requestFn(options, (proxyRes) => {
    res.status(proxyRes.statusCode);
    Object.entries(proxyRes.headers).forEach(([k, v]) => res.setHeader(k, v));
    proxyRes.pipe(res);
  });

  proxyReq.on("error", (err) => {
    console.error("Proxy error:", err.message);
    res.status(502).json({ error: "Backend unavailable", details: err.message });
  });

  req.pipe(proxyReq);
});

// SPA fallback
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Freeland Shop storefront running on http://localhost:${PORT}`);
  console.log(`Proxying /api/* → ${FARM_API_URL}`);
});
