const assert = require("node:assert/strict");
const { mkdtemp, rm, writeFile } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { MAX_IMAGE_SIZE_BYTES, validateImageUpload } = require("../helpers/imageValidation");

test("accepts supported image signatures and rejects unsupported or mismatched content", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "cookverse-image-"));
  try {
    const fixtures = [
      { type: "image/jpeg", bytes: [0xff, 0xd8, 0xff, 0x00] },
      { type: "image/png", bytes: [137, 80, 78, 71, 13, 10, 26, 10] },
      { type: "image/webp", bytes: [...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP")] },
    ];

    for (const [index, fixture] of fixtures.entries()) {
      const tempFilePath = path.join(directory, `image-${index}`);
      await writeFile(tempFilePath, Buffer.from(fixture.bytes));
      assert.equal(await validateImageUpload({
        mimetype: fixture.type,
        size: fixture.bytes.length,
        tempFilePath,
      }), "");
    }

    const invalidPath = path.join(directory, "mismatched");
    await writeFile(invalidPath, "not an image");
    assert.match(await validateImageUpload({
      mimetype: "image/png",
      size: 12,
      tempFilePath: invalidPath,
    }), /does not match/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rejects images outside the upload size limit and unsupported MIME types", async () => {
  assert.match(await validateImageUpload({
    mimetype: "image/jpeg",
    size: MAX_IMAGE_SIZE_BYTES + 1,
  }), /5 MB/);
  assert.match(await validateImageUpload({
    mimetype: "image/gif",
    size: 10,
  }), /JPEG, PNG, or WebP/);
});
