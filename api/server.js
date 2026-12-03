import http from "node:http";
import { execSync } from "node:child_process";

function getRevision() {
  if (process.env.APP_REVISION) {
    return process.env.APP_REVISION;
  }
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
  } catch {
    return "local-dev";
  }
}

export function createApp(options = {}) {
  const revision = options.revision || getRevision();
  const environment = options.environment || process.env.APP_ENV || "local";

  return http.createServer((req, res) => {
    const url = new URL(req.url || "/", "http://localhost");

    if (req.method === "GET" && url.pathname === "/health") {
      const payload = JSON.stringify({
        status: "ok",
        service: "inventario-equipos-starter",
        environment,
        revision,
        timestamp: new Date().toISOString(),
      });

      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Length": Buffer.byteLength(payload),
      });
      res.end(payload);
      return;
    }

    const notFound = JSON.stringify({
      error: "Not Found",
      path: url.pathname,
    });
    res.writeHead(404, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Length": Buffer.byteLength(notFound),
    });
    res.end(notFound);
  });
}

const isMainModule =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));

if (isMainModule) {
  const port = Number(process.env.PORT || 3001);
  const host = process.env.HOST || "127.0.0.1";
  const server = createApp();
  server.listen(port, host, () => {
    console.log(
      `Starter escuchando en http://${host}:${port} (revision=${getRevision()})`,
    );
  });
}
