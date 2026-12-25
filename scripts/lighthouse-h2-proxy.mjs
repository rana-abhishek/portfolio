// HTTPS + HTTP/2 reverse proxy for the Lighthouse check.
// Chrome only speaks h2 over TLS, so this sits in front of `next start` (plain HTTP/1.1).
// Usage: node scripts/lighthouse-h2-proxy.mjs <key.pem> <cert.pem> [listenPort=3443] [targetPort=3000]
import http from "node:http";
import http2 from "node:http2";
import fs from "node:fs";

const [keyFile, certFile, listen = "3443", target = "3000"] = process.argv.slice(2);
if (!keyFile || !certFile) {
  console.error("usage: lighthouse-h2-proxy.mjs <key.pem> <cert.pem> [listenPort] [targetPort]");
  process.exit(1);
}

// Not allowed in HTTP/2 responses (RFC 9113 8.2.2).
const HOP_BY_HOP = ["connection", "keep-alive", "transfer-encoding", "proxy-connection", "upgrade"];

const server = http2.createSecureServer(
  { key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile), allowHTTP1: true },
  (req, res) => {
    const headers = { ...req.headers };
    for (const h of HOP_BY_HOP) delete headers[h];
    delete headers.host;
    // HTTP/2 pseudo-headers (":authority" etc.) are not valid HTTP/1 headers.
    for (const h of Object.keys(headers)) if (h.startsWith(":")) delete headers[h];
    headers.host = `localhost:${target}`;

    const upstream = http.request(
      { host: "127.0.0.1", port: Number(target), method: req.method, path: req.url, headers },
      (up) => {
        const out = { ...up.headers };
        for (const h of HOP_BY_HOP) delete out[h];
        res.writeHead(up.statusCode ?? 502, out);
        up.pipe(res);
      },
    );
    upstream.on("error", () => {
      if (!res.headersSent) res.writeHead(502);
      res.end();
    });
    req.pipe(upstream);
  },
);

server.listen(Number(listen), "127.0.0.1", () => console.log(`h2 proxy listening on https://localhost:${listen}`));
