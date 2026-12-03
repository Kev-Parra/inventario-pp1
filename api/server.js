import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MAX_INT32 = 2147483647;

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

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function validateProductoPayload(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { ok: false, error: "Cuerpo JSON invalido" };
  }

  if (typeof data.nombre !== "string") {
    return { ok: false, error: "El campo nombre debe ser una cadena de texto" };
  }

  const trimmed = data.nombre.trim();
  const codePointLength = [...trimmed].length;
  if (codePointLength < 1 || codePointLength > 100) {
    return {
      ok: false,
      error:
        "El campo nombre sin espacios externos debe tener entre 1 y 100 puntos de codigo",
    };
  }

  if (typeof data.stock !== "number" || !Number.isInteger(data.stock)) {
    return {
      ok: false,
      error: "El campo stock debe ser un numero entero sin coercion",
    };
  }

  if (data.stock < 0 || data.stock > MAX_INT32) {
    return {
      ok: false,
      error: `El campo stock debe estar entre 0 y ${MAX_INT32}`,
    };
  }

  return {
    ok: true,
    value: {
      nombre: trimmed,
      stock: data.stock,
    },
  };
}

function parseUmbralParam(searchParams) {
  const values = searchParams.getAll("umbral");
  if (values.length > 1) {
    return { ok: false, error: "El parametro umbral no puede repetirse" };
  }

  if (values.length === 0) {
    return { ok: true, value: 5 };
  }

  const raw = values[0];
  if (!/^(0|[1-9][0-9]*)$/.test(raw)) {
    return {
      ok: false,
      error:
        "El parametro umbral debe ser un entero decimal canonico entre 0 y 2147483647",
    };
  }

  const num = Number(raw);
  if (!Number.isSafeInteger(num) || num < 0 || num > MAX_INT32) {
    return {
      ok: false,
      error: `El parametro umbral debe estar entre 0 y ${MAX_INT32}`,
    };
  }

  return { ok: true, value: num };
}

const MAX_BODY = 1_000_000;

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let demasiadoGrande = false;
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      if (demasiadoGrande) return;
      raw += chunk;
      if (raw.length > MAX_BODY) {
        demasiadoGrande = true;
        resolve({ tooLarge: true });
      }
    });
    req.on("end", () => {
      if (demasiadoGrande) return;
      if (!raw) {
        resolve({ invalidJson: true });
        return;
      }
      try {
        resolve({ data: JSON.parse(raw) });
      } catch {
        resolve({ invalidJson: true });
      }
    });
    req.on("error", reject);
  });
}

export function createApp(options = {}) {
  const revision = options.revision || getRevision();
  const environment = options.environment || process.env.APP_ENV || "local";
  const productos = [];
  let nextId = 1;

  return http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", "http://localhost");

    if (req.method === "GET" && url.pathname === "/health") {
      sendJson(res, 200, {
        status: "ok",
        service: "inventario-equipos-api",
        environment,
        revision,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (req.method === "GET" && url.pathname === "/") {
      const uiPath = path.resolve(__dirname, "../ui/index.html");
      if (fs.existsSync(uiPath)) {
        const html = fs.readFileSync(uiPath, "utf8");
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Length": Buffer.byteLength(html),
        });
        res.end(html);
        return;
      }
    }

    if (req.method === "GET" && url.pathname === "/productos") {
      sendJson(res, 200, productos);
      return;
    }

    if (req.method === "POST" && url.pathname === "/productos") {
      let parsed;
      try {
        parsed = await readJsonBody(req);
      } catch {
        sendJson(res, 400, { error: "No se pudo leer el cuerpo de la solicitud" });
        return;
      }
      if (parsed.tooLarge) {
        sendJson(res, 413, { error: "Cuerpo demasiado grande" });
        return;
      }
      if (parsed.invalidJson) {
        sendJson(res, 400, { error: "JSON mal formado" });
        return;
      }

      const check = validateProductoPayload(parsed.data);
      if (!check.ok) {
        sendJson(res, 400, { error: check.error });
        return;
      }

      const nuevo = {
        id: nextId++,
        nombre: check.value.nombre,
        stock: check.value.stock,
      };
      productos.push(nuevo);
      sendJson(res, 201, nuevo);
      return;
    }

    if (req.method === "GET" && url.pathname === "/productos/stock-bajo") {
      const umbralCheck = parseUmbralParam(url.searchParams);
      if (!umbralCheck.ok) {
        sendJson(res, 400, { error: umbralCheck.error });
        return;
      }

      const filtrados = productos.filter(
        (item) => item.stock <= umbralCheck.value,
      );
      sendJson(res, 200, filtrados);
      return;
    }

    sendJson(res, 404, {
      error: "Not Found",
      path: url.pathname,
    });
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
      `API escuchando en http://${host}:${port} (revision=${getRevision()})`,
    );
  });
}
