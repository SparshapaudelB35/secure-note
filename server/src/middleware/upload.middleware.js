const { randomUUID } = require("node:crypto");
const { mkdirSync } = require("node:fs");
const path = require("node:path");
const multer = require("multer");
const ApiError = require("../utils/apiError");

const noteDirectory = path.resolve("uploads", "notes");
const avatarDirectory = path.resolve("uploads", "avatars");
mkdirSync(noteDirectory, { recursive: true });
mkdirSync(avatarDirectory, { recursive: true });

const storage = (destination) =>
  multer.diskStorage({
    destination,
    filename: (_request, file, callback) =>
      callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  });

const pdfUpload = multer({
  storage: storage(noteDirectory),
  limits: { fileSize: Number(process.env.MAX_PDF_SIZE_MB || 5) * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const valid =
      file.mimetype === "application/pdf" &&
      path.extname(file.originalname).toLowerCase() === ".pdf";
    callback(valid ? null : new ApiError(415, "Only PDF files are accepted"), valid);
  },
}).single("file");

const avatarUpload = multer({
  storage: storage(avatarDirectory),
  limits: { fileSize: Number(process.env.MAX_AVATAR_SIZE_MB || 2) * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const valid = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    callback(
      valid ? null : new ApiError(415, "Only JPEG, PNG, or WebP images are accepted"),
      valid,
    );
  },
}).single("avatar");

module.exports = { pdfUpload, avatarUpload };
