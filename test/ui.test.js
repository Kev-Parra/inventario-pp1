import test from "node:test";
import assert from "node:assert/strict";
import { conServidor, crear, stockBajo } from "./helpers.js";

async function obtenerInterfaz(base) {
  const res = await fetch(`${base}/`);
  return { status: res.status, tipo: res.headers.get("content-type") || "", html: await res.text() };
}

test("UI: GET / sirve la interfaz con umbral inicial 3, 'Solo stock bajo' y 'Consultar'", async () => {
  await conServidor(async (base) => {
    const ui = await obtenerInterfaz(base);
    assert.equal(ui.status, 200);
    assert.match(ui.tipo, /text\/html/);
    assert.match(ui.html, /id="umbral"[^>]*value="3"/);
    assert.match(ui.html, /id="solo-stock-bajo"/);
    assert.match(ui.html, /Solo stock bajo/);
    assert.match(ui.html, /id="btn-consultar"/);
    assert.match(ui.html, /\/productos\/stock-bajo\?umbral=/);
  });
});

test("UI + API: Router/stock 2 incluido con el umbral inicial de la interfaz (3) y excluido con 1", async () => {
  await conServidor(async (base) => {
    const ui = await obtenerInterfaz(base);
    assert.equal(ui.status, 200);
    const umbralInicial = ui.html.match(/id="umbral"[^>]*value="(\d+)"/)[1];
    assert.equal(umbralInicial, "3");

    const c = await crear(base, { nombre: "Router", stock: 2 });
    assert.equal(c.status, 201);

    const con3 = await stockBajo(base, `?umbral=${umbralInicial}`);
    assert.equal(con3.body.some((p) => p.nombre === "Router"), true);

    const con1 = await stockBajo(base, "?umbral=1");
    assert.equal(con1.body.some((p) => p.nombre === "Router"), false);
  });
});
