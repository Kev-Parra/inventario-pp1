import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../api/server.js";

test("GET /health devuelve estado ok y revision exacta", async () => {
  const server = createApp({
    revision: "test-rev-001",
    environment: "local-test",
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const response = await fetch(`${baseUrl}/health`);
    assert.equal(response.status, 200);

    const body = await response.json();
    assert.equal(body.status, "ok");
    assert.equal(body.revision, "test-rev-001");
    assert.equal(body.environment, "local-test");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
