const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const express = require("express");
const healthRoute = require("../routes/health");

let server;

after(async () => {
  if (!server) return;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("GET /health returns a healthy response", async () => {
  const app = express();
  app.use("/health", healthRoute);
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/health`,
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { message: "Server is healthy" });
});
