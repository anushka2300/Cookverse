const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const express = require("express");

let server;
let logoutError = null;
let destroyed = false;

after(() => new Promise((resolve) => server.close(resolve)));

async function logout() {
  if (!server) {
    const app = express();
    app.use((req, res, next) => {
      req.logout = (callback) => callback(logoutError);
      req.session = { destroy: (callback) => { destroyed = true; callback(); } };
      next();
    });
    app.use("/auth", require("../routes/auth"));
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
  }
  return fetch(`http://127.0.0.1:${server.address().port}/auth/logout`, { redirect: "manual" });
}

test("logout answers with JSON instead of a cross-site redirect and clears the cookie", async () => {
  const response = await logout();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { message: "Logged out" });
  assert.equal(destroyed, true);
  assert.match(response.headers.get("set-cookie"), /^connect\.sid=;.*HttpOnly/);
});

test("logout reports a failure without a stack trace", async () => {
  logoutError = new Error("store down");
  const response = await logout();
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { message: "Could not log out. Please try again." });
});
