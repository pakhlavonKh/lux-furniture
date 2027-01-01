// backend/src/server.js

import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

/* ==============================
   DEPENDENCIES
============================== */

import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

/* ==============================
   ROUTES & MODULES
============================== */

import { connectDB, disconnectDB } from "./config/prisma.js";

import usersRoutes from "./routes/users.routes.js";
import auth_routes from "./routes/auth_routes.js";
import payment_routes from "./routes/payment_routes.js";
import telegram_routes from "./routes/telegram_routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import checkoutRoutes from "./routes/checkout.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import newsRoutes from "./routes/news.routes.js";
import discountsRoutes from "./routes/discounts.routes.js";
import collectionRoutes from "./routes/collection.routes.js";
import productsRoutes from "./routes/products.routes.js";
import leadsRoutes from "./routes/leads.routes.js";

import { error_handler } from "./middleware/error_handler.js";
import { config } from "./config/config.js";

/* ==============================
   SERVER CONFIG
============================== */

const app = express();
const PORT = config.PORT;
const NODE_ENV = config.NODE_ENV;

/* ==============================
   TRUST PROXY (production)
============================== */

app.set("trust proxy", 1);

/* ==============================
   SECURITY
============================== */

if (NODE_ENV === "production") {
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          connectSrc: ["'self'", "https:", "wss:"],
        },
      },
      crossOriginResourcePolicy: false, // Disable helmet's CORP header globally; we set it per-route
    })
  );
} else {
  app.use(
    helmet({
      crossOriginResourcePolicy: false, // Disable helmet's CORP header globally; we set it per-route
    })
  );
}

app.use(compression());

/* ==============================
   CORS
============================== */

// Production origins come from CORS_ORIGINS (comma-separated), e.g.
// "https://lux-furniture-demo.netlify.app,https://manaku.uz".
const allowedOrigins = [
  ...config.CORS_ORIGINS,
  "http://localhost:8080",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Requests without Origin: same-origin, curl, server-to-server (payment providers).
      if (!origin) return callback(null, true);
      // Allow any localhost port in development.
      if (
        NODE_ENV !== "production" &&
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/i.test(origin)
      ) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin) || /^https:\/\/[a-z0-9-]+\.lux-furniture\.com$/i.test(origin)) {
        return callback(null, true);
      }
      // Respond without CORS headers instead of throwing: the browser blocks the
      // request, and the server does not log a 500 for every foreign origin.
      return callback(null, false);
    },
    credentials: true,
  })
);

/* ==============================
   RATE LIMIT (ANTI BOT / DDOS)
============================== */

// Mobile carriers in Uzbekistan put many subscribers behind one public IP (CGNAT),
// so read limits must be generous; writes and auth are limited much harder.
const isProd = NODE_ENV === "production";
// JSON like every other answer: the site takes anything else for "the server is not there".
const tooManyRequests = {
  success: false,
  message: "Too many requests, try again later",
  code: "TOO_MANY_REQUESTS",
};

/** Asking for the total changes nothing: it is a read, only its cart does not fit into an address. */
const isRead = (req) => req.method === "GET" || req.originalUrl.startsWith("/api/checkout/quote");

const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 3000 : 100000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => !isRead(req),
  message: tooManyRequests,
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 300 : 100000,
  standardHeaders: true,
  legacyHeaders: false,
  // Payment providers and Telegram must never be throttled.
  skip: (req) =>
    isRead(req) ||
    req.method === "OPTIONS" ||
    req.originalUrl.startsWith("/api/telegram/webhook") ||
    /^\/api\/payments\/(payme|click|uzum)\//.test(req.originalUrl),
  message: tooManyRequests,
});

// Only failed attempts count, so a shared IP does not lock out honest users.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 30 : 100000,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: "Too many attempts, try again later", code: "TOO_MANY_ATTEMPTS" },
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 10 : 100000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method !== "POST",
  message: { success: false, message: "Too many messages, try again later", code: "TOO_MANY_MESSAGES" },
});

// Orders without an account are not tied to anyone, so they are limited per IP
// (generous enough for a family/office behind one carrier IP). Signed-in orders skip it.
const guestCheckoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 15 : 100000,
  standardHeaders: true,
  legacyHeaders: false,
  // Asking for the total (/quote) places nothing, so it does not use up the order limit.
  skip: (req) =>
    req.method !== "POST" || req.path === "/quote" || Boolean(req.headers.authorization),
  message: { success: false, message: "Too many orders, try again later", code: "TOO_MANY_ORDERS" },
});

app.use("/api", readLimiter, writeLimiter);
app.use(["/api/auth/login", "/api/auth/register"], authLimiter);
app.use("/api/checkout", guestCheckoutLimiter);
app.use(["/api/leads", "/api/telegram/contact"], contactLimiter);

/* ==============================
   CORE MIDDLEWARE
============================== */

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));

/* ==============================
   STATIC FILES (UPLOADS) - CORS FOR IMAGES
============================== */

// Middleware to add image-specific CORS & cross-origin headers
// These headers are REQUIRED for <img> tags to load images from cross-origin sources
app.use("/uploads", (req, res, next) => {
  // CORS Header: Allow the requesting origin to access the resource
  // This header tells the browser "yes, you (the frontend) can use this image"
  // Required for XMLHttpRequest/fetch; <img> tags also check this
  res.set("Access-Control-Allow-Origin", "*");

  // Cross-Origin-Resource-Policy Header: Explicitly allow cross-origin resource access
  // This is the KEY header for <img> tag cross-origin loading (modern browsers)
  // Values: "cross-origin" (allow all), "same-site" (same site only), "same-origin" (same origin only)
  res.set("Cross-Origin-Resource-Policy", "cross-origin");

  // CORS Preflight: Handle OPTIONS requests from browsers
  // Browsers send OPTIONS before GET on cross-origin requests
  if (req.method === "OPTIONS") {
    res.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type, Accept, Range");
    res.set("Access-Control-Max-Age", "86400"); // Cache preflight for 24h
    return res.sendStatus(200);
  }

  next();
});

// Files that customers send with a request are for the administrator only (routes/leads.routes.js).
app.use("/uploads/private", (req, res) => res.sendStatus(404));

// Serve static files with proper caching
app.use(
  "/uploads",
  express.static(path.resolve(__dirname, "../uploads"), {
    maxAge: "7d", // Browser caches images for 7 days
    etag: false, // Disable ETag for better caching with maxAge
    lastModified: false,
    setHeaders: (res, filePath) => {
      // Set proper Content-Type based on file extension
      const ext = filePath.split(".").pop();
      const contentTypes = {
        webp: "image/webp",
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        gif: "image/gif",
        avif: "image/avif",
      };
      const mimeType = contentTypes[ext?.toLowerCase()] || "application/octet-stream";
      res.set("Content-Type", mimeType);
    },
  })
);

/* ==============================
   ROUTES
============================== */

app.use("/api/auth", auth_routes);
app.use("/api/cart", cartRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/payments", payment_routes);
app.use("/api/upload", uploadRoutes);
app.use("/api/telegram", telegram_routes);
app.use("/api/orders", ordersRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/discounts", discountsRoutes);
app.use("/api/collections", collectionRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/leads", leadsRoutes);

/* ==============================
   HEALTH CHECK
============================== */

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

/* ==============================
   404
============================== */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

/* ==============================
   ERROR HANDLER
============================== */

app.use(error_handler);

/* ==============================
   SERVER START
============================== */

const start_server = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`Server started: env=${NODE_ENV} port=${PORT}`);
      if (NODE_ENV === "production" && !process.env.CORS_ORIGINS) {
        console.warn(`CORS_ORIGINS is not set; allowing defaults: ${config.CORS_ORIGINS.join(", ")}`);
      }
    });

    /* ==============================
       GRACEFUL SHUTDOWN
    ============================== */

    const shutdown = async () => {
      console.log("Shutting down server...");

      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);

  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

start_server();

export default app;