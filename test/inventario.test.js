import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../api/server.js";

async function withServer(fn) {
  const server = createApp({ revision: "test-rev", environment: "test" });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("RF-02: GET /productos inicia vacio con estado 200", async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/productos`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.deepEqual(data, []);
  });
});

test("RF-01 y RF-02: crea producto valido con trim, stock limite y conserva estado ante rechazo 400", async () => {
  await withServer(async (baseUrl) => {
    const okRes = await fetch(`${baseUrl}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "  Switch Managed 24p  ", stock: 0 }),
    });
    assert.equal(okRes.status, 201);
    const created = await okRes.json();
    assert.equal(created.nombre, "Switch Managed 24p");
    assert.equal(created.stock, 0);
    assert.ok(created.id !== undefined && created.id !== null);

    const maxStockRes = await fetch(`${baseUrl}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "Cable Fibra", stock: 2147483647 }),
    });
    assert.equal(maxStockRes.status, 201);

    const invalidCases = [
      { nombre: "   ", stock: 2 },
      { nombre: "", stock: 2 },
      { nombre: 123, stock: 2 },
      { nombre: "a".repeat(101), stock: 2 },
      { nombre: "Router", stock: "2" },
      { nombre: "Router", stock: -1 },
      { nombre: "Router", stock: 1.5 },
      { nombre: "Router", stock: 2147483648 },
      { nombre: "Router", stock: true },
    ];

    for (const payload of invalidCases) {
      const badRes = await fetch(`${baseUrl}/productos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      assert.equal(
        badRes.status,
        400,
        `Debio rechazar payload: ${JSON.stringify(payload)}`,
      );
    }

    const listRes = await fetch(`${baseUrl}/productos`);
    assert.equal(listRes.status, 200);
    const items = await listRes.json();
    assert.equal(items.length, 2);
    assert.deepEqual(
      items.map((i) => i.nombre),
      ["Switch Managed 24p", "Cable Fibra"],
    );
  });
});

test("RF-01: acepta nombre de exactamente 100 puntos de codigo Unicode y rechaza 101", async () => {
  await withServer(async (baseUrl) => {
    const cienEmoji = "🔌".repeat(100);
    const res100 = await fetch(`${baseUrl}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: `  ${cienEmoji}  `, stock: 4 }),
    });
    assert.equal(res100.status, 201);
    const body100 = await res100.json();
    assert.equal([...body100.nombre].length, 100);

    const res101 = await fetch(`${baseUrl}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "🔌".repeat(101), stock: 4 }),
    });
    assert.equal(res101.status, 400);
  });
});

test("RF-03: stock bajo con umbral por defecto 5, umbral 3 incluye Router(2) y umbral 1 lo excluye", async () => {
  await withServer(async (baseUrl) => {
    await fetch(`${baseUrl}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "Router", stock: 2 }),
    });
    await fetch(`${baseUrl}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "Access Point", stock: 5 }),
    });
    await fetch(`${baseUrl}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "Servidor Rack", stock: 8 }),
    });

    const defaultLow = await fetch(`${baseUrl}/productos/stock-bajo`);
    assert.equal(defaultLow.status, 200);
    const defaultItems = await defaultLow.json();
    assert.deepEqual(
      defaultItems.map((i) => i.nombre),
      ["Router", "Access Point"],
    );

    const low3 = await fetch(`${baseUrl}/productos/stock-bajo?umbral=3`);
    assert.equal(low3.status, 200);
    const items3 = await low3.json();
    assert.deepEqual(
      items3.map((i) => i.nombre),
      ["Router"],
    );

    const low1 = await fetch(`${baseUrl}/productos/stock-bajo?umbral=1`);
    assert.equal(low1.status, 200);
    const items1 = await low1.json();
    assert.deepEqual(items1, []);

    const badThresholds = [
      `${baseUrl}/productos/stock-bajo?umbral=abc`,
      `${baseUrl}/productos/stock-bajo?umbral=-1`,
      `${baseUrl}/productos/stock-bajo?umbral=1.5`,
      `${baseUrl}/productos/stock-bajo?umbral=2147483648`,
      `${baseUrl}/productos/stock-bajo?umbral=3&umbral=2`,
    ];

    for (const badUrl of badThresholds) {
      const badRes = await fetch(badUrl);
      assert.equal(badRes.status, 400, `Debio rechazar URL: ${badUrl}`);
    }
  });
});

test("RF-03 UI: interfaz sirve umbral inicial 3 y permite crear Router(2) y filtrar por umbral 3 y 1", async () => {
  await withServer(async (baseUrl) => {
    const uiRes = await fetch(`${baseUrl}/`);
    assert.equal(uiRes.status, 200);
    const html = await uiRes.text();
    assert.match(html, /id="umbral"[^>]*value="3"/);
    assert.match(html, /Solo stock bajo/);

    const createRes = await fetch(`${baseUrl}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "Router", stock: 2 }),
    });
    assert.equal(createRes.status, 201);

    const allRes = await fetch(`${baseUrl}/productos`);
    assert.equal(allRes.status, 200);
    const allList = await allRes.json();
    assert.equal(
      allList.some((p) => p.nombre === "Router" && p.stock === 2),
      true,
    );

    const filter3Res = await fetch(`${baseUrl}/productos/stock-bajo?umbral=3`);
    const filter3List = await filter3Res.json();
    assert.equal(
      filter3List.some((p) => p.nombre === "Router"),
      true,
    );

    const filter1Res = await fetch(`${baseUrl}/productos/stock-bajo?umbral=1`);
    const filter1List = await filter1Res.json();
    assert.equal(
      filter1List.some((p) => p.nombre === "Router"),
      false,
    );
  });
});
