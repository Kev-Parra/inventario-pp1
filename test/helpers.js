import { createApp } from "../api/server.js";

// Cada prueba levanta su propia instancia: estado aislado y volatil (RF-02).
export async function conServidor(fn) {
  const server = createApp({ revision: "test-rev", environment: "test" });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    await fn(base);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

export async function crear(base, cuerpo) {
  const res = await fetch(`${base}/productos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
  });
  return { status: res.status, body: await res.json() };
}

export async function listar(base) {
  const res = await fetch(`${base}/productos`);
  return { status: res.status, body: await res.json() };
}

export async function stockBajo(base, query = "") {
  const res = await fetch(`${base}/productos/stock-bajo${query}`);
  return { status: res.status, body: await res.json() };
}
