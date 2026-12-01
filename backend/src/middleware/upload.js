// backend/src/middleware/upload.js
import multer from "multer";

// Raster formats only: SVG can carry scripts and is served from our own origin.
export const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10,
  },
  fileFilter(req, file, cb) {
    if (!ALLOWED_IMAGE_TYPES[file.mimetype]) {
      return cb(new Error("Only JPEG, PNG, WebP, GIF or AVIF images are allowed"));
    }
    cb(null, true);
  },
});

export default upload;
