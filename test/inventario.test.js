import test from "node:test";
import assert from "node:assert/strict";
import { conServidor, crear, listar, stockBajo } from "./helpers.js";

const MAX = 2147483647;

// ---------------------------------------------------------------------------
// RF-01 · POST /productos — casos validos y fronteras
// ---------------------------------------------------------------------------
const validos = [
  ["caso normal Router/2", { nombre: "Router", stock: 2 }, "Router", 2],
  ["recorta espacios externos", { nombre: "  Switch 24p  ", stock: 7 }, "Switch 24p", 7],
  ["conserva espacios internos", { nombre: "Laptop  Dell", stock: 1 }, "Laptop  Dell", 1],
  ["frontera stock 0", { nombre: "Mouse", stock: 0 }, "Mouse", 0],
  ["frontera stock maximo", { nombre: "Cable", stock: MAX }, "Cable", MAX],
  ["frontera nombre de 1 punto de codigo", { nombre: "A", stock: 1 }, "A", 1],
  ["frontera nombre de 100 caracteres", { nombre: "x".repeat(100), stock: 1 }, "x".repeat(100), 1],
  ["100 puntos de codigo emoji (200 unidades UTF-16)", { nombre: "😀".repeat(100), stock: 1 }, "😀".repeat(100), 1],
  ["100 puntos tras recortar espacios", { nombre: `  ${"y".repeat(100)}  `, stock: 1 }, "y".repeat(100), 1],
  ["acepta acentos y enie", { nombre: "Cámara Ñandú", stock: 4 }, "Cámara Ñandú", 4],
  ["ignora campos fuera de alcance (precio)", { nombre: "Proyector", stock: 2, precio: 99 }, "Proyector", 2],
];

for (const [nombreCaso, cuerpo, nombreEsperado, stockEsperado] of validos) {
  test(`RF-01 valido: ${nombreCaso} -> 201`, async () => {
    await conServidor(async (base) => {
      const r = await crear(base, cuerpo);
      assert.equal(r.status, 201);
      assert.deepEqual(Object.keys(r.body).sort(), ["id", "nombre", "stock"]);
      assert.equal(r.body.nombre, nombreEsperado);
      assert.equal(r.body.stock, stockEsperado);
      assert.equal(Number.isInteger(r.body.id), true);
    });
  });
}

test("RF-01: ids consecutivos por instancia", async () => {
  await conServidor(async (base) => {
    const a = await crear(base, { nombre: "A", stock: 1 });
    const b = await crear(base, { nombre: "B", stock: 1 });
    assert.equal(b.body.id, a.body.id + 1);
  });
});

// ---------------------------------------------------------------------------
// RF-01 · rechazos: 400 con error documentado y SIN agregar productos
// ---------------------------------------------------------------------------
const invalidos = [
  ["nombre vacio", { nombre: "", stock: 1 }],
  ["nombre solo espacios", { nombre: "    ", stock: 1 }],
  ["nombre ausente", { stock: 1 }],
  ["nombre null", { nombre: null, stock: 1 }],
  ["nombre numerico", { nombre: 123, stock: 1 }],
  ["nombre arreglo", { nombre: ["Router"], stock: 1 }],
  ["nombre 101 caracteres", { nombre: "x".repeat(101), stock: 1 }],
  ["nombre 101 emoji", { nombre: "😀".repeat(101), stock: 1 }],
  ["stock cadena numerica '2'", { nombre: "Router", stock: "2" }],
  ["stock negativo -1", { nombre: "Router", stock: -1 }],
  ["stock decimal 1.5", { nombre: "Router", stock: 1.5 }],
  ["stock maximo+1", { nombre: "Router", stock: MAX + 1 }],
  ["stock booleano", { nombre: "Router", stock: true }],
  ["stock null", { nombre: "Router", stock: null }],
  ["stock ausente", { nombre: "Router" }],
  ["stock texto", { nombre: "Router", stock: "abc" }],
  ["stock arreglo", { nombre: "Router", stock: [2] }],
  ["stock objeto", { nombre: "Router", stock: { v: 2 } }],
  ["stock 1e10", '{"nombre":"Router","stock":1e10}'],
  ["JSON mal formado", '{"nombre":"Router",'],
  ["cuerpo vacio", ""],
  ["cuerpo arreglo", "[]"],
  ["cuerpo null", "null"],
  ["cuerpo cadena", '"Router"'],
];

for (const [nombreCaso, cuerpo] of invalidos) {
  test(`RF-01 rechazo: ${nombreCaso} -> 400 sin mutar estado`, async () => {
    await conServidor(async (base) => {
      await crear(base, { nombre: "Previo", stock: 9 });
      const antes = await listar(base);
      const r = await crear(base, cuerpo);
      assert.equal(r.status, 400);
      assert.equal(typeof r.body.error, "string");
      assert.ok(r.body.error.length > 0);
      const despues = await listar(base);
      assert.deepEqual(despues.body, antes.body);
    });
  });
}

// ---------------------------------------------------------------------------
// RF-02 · GET /productos
// ---------------------------------------------------------------------------
test("RF-02: inventario vacio devuelve 200 y []", async () => {
  await conServidor(async (base) => {
    const r = await listar(base);
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, []);
  });
});

test("RF-02: tras alta valida contiene el producto", async () => {
  await conServidor(async (base) => {
    const c = await crear(base, { nombre: "Router", stock: 2 });
    const r = await listar(base);
    assert.deepEqual(r.body, [c.body]);
  });
});

test("RF-02: conserva orden de registro", async () => {
  await conServidor(async (base) => {
    await crear(base, { nombre: "Uno", stock: 1 });
    await crear(base, { nombre: "Dos", stock: 2 });
    const r = await listar(base);
    assert.deepEqual(r.body.map((p) => p.nombre), ["Uno", "Dos"]);
  });
});

test("RF-02: tras rechazo conserva exactamente el estado anterior", async () => {
  await conServidor(async (base) => {
    await crear(base, { nombre: "Router", stock: 2 });
    const antes = await listar(base);
    await crear(base, { nombre: "Router", stock: -5 });
    const despues = await listar(base);
    assert.deepEqual(despues.body, antes.body);
  });
});

test("RF-02: cada instancia empieza con estado aislado", async () => {
  await conServidor(async (base) => {
    await crear(base, { nombre: "Solo en A", stock: 1 });
  });
  await conServidor(async (base) => {
    const r = await listar(base);
    assert.deepEqual(r.body, []);
  });
});

// ---------------------------------------------------------------------------
// RF-03 · GET /productos/stock-bajo
// ---------------------------------------------------------------------------
async function sembrar(base) {
  for (const [nombre, stock] of [["Cero", 0], ["Router", 2], ["Tres", 3], ["Cinco", 5], ["Seis", 6], ["Max", MAX]]) {
    await crear(base, { nombre, stock });
  }
}

const filtros = [
  ["sin parametro usa umbral 5", "", ["Cero", "Router", "Tres", "Cinco"]],
  ["umbral=3 incluye Router (stock<=umbral)", "?umbral=3", ["Cero", "Router", "Tres"]],
  ["umbral=1 excluye Router", "?umbral=1", ["Cero"]],
  ["umbral=2 incluye igualdad", "?umbral=2", ["Cero", "Router"]],
  ["umbral=0 solo stock cero", "?umbral=0", ["Cero"]],
  ["umbral maximo incluye todo", `?umbral=${MAX}`, ["Cero", "Router", "Tres", "Cinco", "Seis", "Max"]],
];

for (const [nombreCaso, query, esperados] of filtros) {
  test(`RF-03: ${nombreCaso}`, async () => {
    await conServidor(async (base) => {
      await sembrar(base);
      const r = await stockBajo(base, query);
      assert.equal(r.status, 200);
      assert.deepEqual(r.body.map((p) => p.nombre), esperados);
    });
  });
}

test("RF-03: inventario vacio devuelve 200 y []", async () => {
  await conServidor(async (base) => {
    const r = await stockBajo(base, "?umbral=3");
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, []);
  });
});

const umbralesInvalidos = [
  ["vacio", "?umbral="],
  ["negativo", "?umbral=-1"],
  ["decimal", "?umbral=1.5"],
  ["texto", "?umbral=abc"],
  ["cero a la izquierda", "?umbral=03"],
  ["signo +", "?umbral=%2B3"],
  ["espacio", "?umbral=%203"],
  ["sufijo de texto", "?umbral=3a"],
  ["hexadecimal", "?umbral=0x10"],
  ["notacion cientifica", "?umbral=1e3"],
  ["maximo+1", `?umbral=${MAX + 1}`],
  ["repetido", "?umbral=3&umbral=3"],
];

for (const [nombreCaso, query] of umbralesInvalidos) {
  test(`RF-03 rechazo umbral ${nombreCaso} -> 400`, async () => {
    await conServidor(async (base) => {
      const r = await stockBajo(base, query);
      assert.equal(r.status, 400);
      assert.equal(typeof r.body.error, "string");
    });
  });
}

test("RF-03: un umbral invalido no modifica el inventario", async () => {
  await conServidor(async (base) => {
    await sembrar(base);
    const antes = await listar(base);
    await stockBajo(base, "?umbral=-1");
    const despues = await listar(base);
    assert.deepEqual(despues.body, antes.body);
  });
});

test("Ruta inexistente devuelve 404 JSON", async () => {
  await conServidor(async (base) => {
    const res = await fetch(`${base}/no-existe`);
    assert.equal(res.status, 404);
    assert.equal((await res.json()).error, "Not Found");
  });
});
