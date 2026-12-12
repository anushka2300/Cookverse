const os = require("os");
const path = require("path");
const fs = require("fs/promises");
const fileUpload = require("express-fileupload");
const { MAX_IMAGE_SIZE_BYTES, validateImageUpload } = require("../helpers/imageValidation");

const imageUploadMiddleware = fileUpload({
  useTempFiles: true,
  tempFileDir: path.join(os.tmpdir(), "cookverse-uploads"),
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
  abortOnLimit: true,
  responseOnLimit: "Image must be 5 MB or smaller",
});

function scheduleTempFileCleanup(res, file) {
  if (!file?.tempFilePath) return;
  res.once("close", () => {
    fs.unlink(file.tempFilePath).catch((error) => {
      if (error.code !== "ENOENT") {
        console.error("Could not remove uploaded temporary image:", error);
      }
    });
  });
}

/**
 * Reads exactly one validated image from req.files[field]. Sends a 400 response
 * and returns null when the upload is missing, repeated, or not a real image.
 * With optional: true a missing upload returns undefined instead.
 * Temporary files are always removed once the response closes.
 */
async function takeSingleImage(req, res, { field = "image", missingMessage, optional = false }) {
  const file = req.files?.[field];
  if (!file && optional) return undefined;
  if (!file) {
    res.status(400).json({ message: missingMessage });
    return null;
  }
  if (Array.isArray(file)) {
    file.forEach((upload) => scheduleTempFileCleanup(res, upload));
    res.status(400).json({ message: "Choose only one image" });
    return null;
  }
  scheduleTempFileCleanup(res, file);
  const fileError = await validateImageUpload(file);
  if (fileError) {
    res.status(400).json({ message: fileError });
    return null;
  }
  return file;
}

module.exports = { imageUploadMiddleware, takeSingleImage };
