const fs = require("fs/promises");

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function validateImageUpload(file) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
    return "Use a JPEG, PNG, or WebP image";
  }
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image must be larger than 0 bytes and 5 MB or smaller";
  }

  const handle = await fs.open(file.tempFilePath, "r");
  const header = Buffer.alloc(12);
  let bytesRead;
  try {
    ({ bytesRead } = await handle.read(header, 0, header.length, 0));
  } finally {
    await handle.close();
  }

  const bytes = header.subarray(0, bytesRead);
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isWebp = bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF"
    && bytes.toString("ascii", 8, 12) === "WEBP";
  const validSignature = file.mimetype === "image/jpeg" ? isJpeg
    : file.mimetype === "image/png" ? isPng
      : isWebp;

  return validSignature ? "" : "The file content does not match a supported image format";
}

module.exports = { MAX_IMAGE_SIZE_BYTES, validateImageUpload };
