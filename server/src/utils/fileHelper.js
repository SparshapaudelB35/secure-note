const { unlink } = require("node:fs/promises");
const path = require("node:path");

function resolveSafePath(rootDirectory, filename) {
  const root = path.resolve(rootDirectory);
  const target = path.resolve(root, path.basename(filename));
  if (!target.startsWith(`${root}${path.sep}`)) {
    throw new Error("Unsafe file path");
  }
  return target;
}

async function deleteFile(filePath) {
  if (!filePath) return false;
  try {
    await unlink(path.resolve(filePath));
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

function sanitizeDownloadName(filename = "download") {
  return path.basename(filename).replace(/[\r\n"]/g, "_");
}

module.exports = { resolveSafePath, deleteFile, sanitizeDownloadName };
