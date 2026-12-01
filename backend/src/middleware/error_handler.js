// backend/src/middleware/error_handler.js
import multer from "multer";

/**
 * Error with an HTTP status. Throw it from controllers for expected failures
 * (validation, empty cart, out of stock): the message is safe to show to users.
 */
export class HttpError extends Error {
  constructor(status_code, message, code) {
    super(message);
    this.status_code = status_code;
    this.code = code;
  }
}

export const error_handler = (err, req, res, next) => {
  let status_code = err.status_code || err.statusCode || 500;

  if (err instanceof multer.MulterError || /images are allowed/.test(err.message || "")) {
    status_code = 400;
  } else if (err.name === "CastError") {
    status_code = 400;
  } else if (err.name === "ValidationError") {
    status_code = 400;
  }

  const isServerError = status_code >= 500;
  const isDev = process.env.NODE_ENV === "development";

  console.error("[ERROR]", {
    status_code,
    message: err.message,
    path: req.originalUrl,
    method: req.method,
    ...(isServerError && { stack: err.stack }),
  });

  if (res.headersSent) return next(err);

  res.status(status_code).json({
    success: false,
    // Internal error details (Mongo messages, stack traces) stay in the logs.
    message: isServerError && !isDev ? "Internal Server Error" : err.message,
    ...(err.code && { code: err.code }),
    ...(isDev && isServerError && { error: err.stack }),
  });
};

export const async_handler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
