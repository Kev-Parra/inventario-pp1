import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../api/server.js';

async function withServer(fn) {
  const server = createApp({ revision: 'test-rev', environment: 'test' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('RF-02 y RF-03: crea Router(2), lista y filtra umbral 3 vs 1', async () => {
  await withServer(async (baseUrl) => {
    const createRes = await fetch(`${baseUrl}/productos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Router', stock: 2 })
    });
    assert.equal(createRes.status, 201);

    const listRes = await fetch(`${baseUrl}/productos`);
    assert.equal(listRes.status, 200);
    const list = await listRes.json();
    assert.equal(list.some((p) => p.nombre === 'Router' && p.stock === 2), true);

    const low3 = await fetch(`${baseUrl}/productos/stock-bajo?umbral=3`);
    const items3 = await low3.json();
    assert.equal(items3.some((p) => p.nombre === 'Router'), true);

    const low1 = await fetch(`${baseUrl}/productos/stock-bajo?umbral=1`);
    const items1 = await low1.json();
    assert.equal(items1.some((p) => p.nombre === 'Router'), false);
  });
});
