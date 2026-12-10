const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 8765;
const ROOT = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

http
  .createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath === "/") {
      urlPath = "/index.html";
    }

    const rel = urlPath.replace(/^\//, "").replace(/\/$/, "");
    let filePath = path.normalize(path.join(ROOT, rel));
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    const tryPaths = [filePath];
    if (!path.extname(rel)) {
      tryPaths.push(path.join(ROOT, rel + ".html"), path.join(ROOT, rel, "index.html"));
    }

    const serveFile = (index) => {
      if (index >= tryPaths.length) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const candidate = tryPaths[index];
      if (!candidate.startsWith(ROOT)) {
        serveFile(index + 1);
        return;
      }
      fs.readFile(candidate, (err, data) => {
        if (err) {
          serveFile(index + 1);
          return;
        }
        const ext = path.extname(candidate).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        res.end(data);
      });
    };

    serveFile(0);
  })
  .listen(PORT, "127.0.0.1", () => {
    console.log(`Cỏ Cún site: http://127.0.0.1:${PORT}/`);
  });