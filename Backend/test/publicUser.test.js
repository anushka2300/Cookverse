const test = require("node:test");
const assert = require("node:assert/strict");
const { toPublicUser } = require("../helpers/publicUser");

test("toPublicUser drops the password hash and Google id", () => {
  const user = toPublicUser({ _id: "u1", name: "A", email: "a@x.io", password: "$2a$hash", googleId: "g1", photo: "p" });
  assert.deepEqual(Object.keys(user).sort(), ["_id", "email", "name", "photo"]);
  assert.equal(toPublicUser(null), null);
});
