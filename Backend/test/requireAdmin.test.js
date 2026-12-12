const test = require("node:test");
const assert = require("node:assert/strict");
const { requireAdmin, isAdmin, getAdminEmails } = require("../middleware/requireAdmin");

function run(req) {
  const res = { statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
  let nextCalled = false;
  requireAdmin(req, res, () => { nextCalled = true; });
  return { res, nextCalled };
}

test("getAdminEmails parses a comma-separated list case-insensitively", () => {
  assert.deepEqual([...getAdminEmails(" Admin@Example.com, ,b@x.io ")], ["admin@example.com", "b@x.io"]);
  assert.equal(getAdminEmails(undefined).size, 0);
});

test("isAdmin matches listed emails only", () => {
  const admins = getAdminEmails("admin@example.com");
  assert.equal(isAdmin({ email: "ADMIN@example.com" }, admins), true);
  assert.equal(isAdmin({ email: "other@example.com" }, admins), false);
  assert.equal(isAdmin({}, admins), false);
  assert.equal(isAdmin({ email: "admin@example.com" }, getAdminEmails("")), false);
});

test("requireAdmin returns 401 when signed out and 403 for non-admins", () => {
  const previous = process.env.ADMIN_EMAILS;
  process.env.ADMIN_EMAILS = "admin@example.com";
  try {
    assert.equal(run({ isAuthenticated: () => false }).res.statusCode, 401);
    assert.equal(run({ isAuthenticated: () => true, user: { email: "user@example.com" } }).res.statusCode, 403);
    assert.equal(run({ isAuthenticated: () => true, user: { email: "admin@example.com" } }).nextCalled, true);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_EMAILS;
    else process.env.ADMIN_EMAILS = previous;
  }
});
