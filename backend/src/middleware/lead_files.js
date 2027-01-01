// backend/src/middleware/lead_files.js — a floor plan or a list of furniture sent with a request.
//
// Anyone can send a file here, so nothing of it is ever served by the site: files lie outside the
// public part of uploads/ and are given only to an administrator, as a download.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import { HttpError } from "./error_handler.js";

export const MAX_FILES = 3;
export const MAX_FILE_MB = 10;

const EXTENSIONS = new Set([
  ".pdf", ".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif",
  ".xls", ".xlsx", ".csv", ".doc", ".docx", ".txt", ".dwg", ".dxf",
]);

const DIRECTORY = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../uploads/private/leads"
);

const receive = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: MAX_FILES, fields: 5, fieldSize: 256 * 1024 },
}).array("files", MAX_FILES);

/** The name as the customer sees it, without paths and control characters. */
export function safeFileName(original) {
  // multer reads names as latin1, browsers send them in UTF-8.
  const decoded = Buffer.from(String(original ?? ""), "latin1").toString("utf8");
  const raw = decoded.includes("\ufffd") ? String(original) : decoded;
  const name = path.basename(raw.replace(/\\/g, "/")).replace(/[\p{Cc}"<>|:*?]/gu, "").trim();
  const extension = path.extname(name).toLowerCase();
  return { name: name.length > 120 ? `${name.slice(0, 110)}${extension}` : name, extension };
}

/** Accepts both a JSON request and a form with files: { payload: "<json>", files: [...] }. */
export function receiveLeadFiles(req, res, next) {
  receive(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      return next(
        new HttpError(
          tooLarge ? 413 : 400,
          tooLarge ? `A file must not be larger than ${MAX_FILE_MB} MB` : `No more than ${MAX_FILES} files`,
          tooLarge ? "FILE_TOO_LARGE" : "TOO_MANY_FILES"
        )
      );
    }
    if (error) return next(error);

    try {
      req.leadFiles = (req.files ?? []).map((file) => {
        const { name, extension } = safeFileName(file.originalname);
        if (!name || !EXTENSIONS.has(extension)) {
          throw new HttpError(400, "This kind of file is not accepted", "FILE_TYPE_NOT_ALLOWED");
        }
        return { id: `${uuidv4()}${extension}`, name, size: file.size, buffer: file.buffer };
      });
      if (typeof req.body?.payload === "string") req.body = JSON.parse(req.body.payload);
      return next();
    } catch (e) {
      return next(e instanceof SyntaxError ? new HttpError(400, "Invalid request", "INVALID_REQUEST") : e);
    }
  });
}

/** Writes the files to the disk; returns what is kept in the database. */
export async function storeLeadFiles(files) {
  await fs.mkdir(DIRECTORY, { recursive: true });
  await Promise.all(files.map((file) => fs.writeFile(path.join(DIRECTORY, file.id), file.buffer)));
  return files.map(({ id, name, size }) => ({ id, name, size }));
}

/** Path of a stored file. The id comes from the database record, never from the address. */
export const leadFilePath = (file) => path.join(DIRECTORY, path.basename(file.id));
