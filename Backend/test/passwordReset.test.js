const assert = require("node:assert/strict");
const { after, afterEach, before, mock, test } = require("node:test");
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { createResetToken, getPasswordError, hashResetToken } = require("../helpers/passwordReset");

const realFetch = global.fetch;
const EMAIL_ENV = { BREVO_API_KEY: "test", EMAIL_FROM: "from@example.com", CLIENT_URL: "https://client.example/" };
let server;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/auth", require("../routes/auth"));
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
});

after(() => new Promise((resolve) => server.close(resolve)));

afterEach(() => {
  mock.restoreAll();
  Object.keys(EMAIL_ENV).forEach((name) => delete process.env[name]);
});

const post = (path, body) => realFetch(`http://127.0.0.1:${server.address().port}/auth/${path}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

test("stores only a hash of the reset token", () => {
  const { token, tokenHash, expiresAt } = createResetToken(0);
  assert.notEqual(token, tokenHash);
  assert.equal(hashResetToken(token), tokenHash);
  assert.equal(expiresAt.getTime(), 60 * 60 * 1000);
});

test("validates new passwords", () => {
  assert.ok(getPasswordError("short"));
  assert.ok(getPasswordError({ $ne: null }));
  assert.ok(getPasswordError("a".repeat(73)));
  assert.equal(getPasswordError("long enough"), null);
});

test("forgot-password reports when email is not configured", async () => {
  assert.equal((await post("forgot-password", { email: "a@example.com" })).status, 503);
});

test("forgot-password gives the same reply for known and unknown accounts", async () => {
  Object.assign(process.env, EMAIL_ENV);
  const sent = [];
  mock.method(global, "fetch", async (url, options) => {
    sent.push(JSON.parse(options.body));
    return { ok: true };
  });
  mock.method(User, "findOneAndUpdate", async ({ email }) => (email === "known@example.com" ? { email } : null));

  const known = await post("forgot-password", { email: "known@example.com" });
  const unknown = await post("forgot-password", { email: "unknown@example.com" });

  assert.equal(known.status, 200);
  assert.equal(unknown.status, 200);
  assert.deepEqual(await known.json(), await unknown.json());
  assert.equal(sent.length, 1);
  assert.match(sent[0].textContent, /https:\/\/client\.example\/reset-password#token=[0-9a-f]{64}/);
});

test("reset-password rejects an unknown or expired token", async () => {
  mock.method(User, "findOneAndUpdate", async () => null);
  assert.equal((await post("reset-password", { token: "bad", password: "new password" })).status, 400);
});

test("reset-password saves a hashed password and clears the token", async () => {
  const update = mock.method(User, "findOneAndUpdate", async () => ({ _id: "1" }));
  const response = await post("reset-password", { token: "good", password: "new password" });

  assert.equal(response.status, 200);
  const [filter, changes] = update.mock.calls[0].arguments;
  assert.equal(filter.passwordResetTokenHash, hashResetToken("good"));
  assert.ok(filter.passwordResetExpiresAt.$gt instanceof Date);
  assert.ok(await bcrypt.compare("new password", changes.$set.password));
  assert.ok("passwordResetTokenHash" in changes.$unset);
});
